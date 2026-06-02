// Tests are required to publish this package — the gate runs them via jest.
import { Pulse } from '../gen/imports/axiom-official-mutation-demo-messages/0.1.0/pulse_pb';
import { addNode } from './add_node';
import { AxiomContext, AxiomLogger, AxiomAgent, AxiomAgentMemory, AxiomSessionMemory, AxiomSessionHistory, AxiomSecrets, AxiomReflection, AxiomMutation } from '../gen/axiomContext';

const testSessionHistory: AxiomSessionHistory = {
  last: async () => [],
  append: async () => {},
};
const testSessionMemory: AxiomSessionMemory = {
  search: async () => [],
  write: async () => '',
  history: () => testSessionHistory,
  end: async () => {},
};
const testAgentMemory: AxiomAgentMemory = {
  session: () => testSessionMemory,
  search: async () => [],
  write: async () => '',
};
const testAgent: AxiomAgent = { memory: testAgentMemory };

// A recording mutation surface: capture addNode/addEdge calls so the test can
// assert the node spliced the right package and wired the edge from its own
// current instance.
function recordingMutation(): { mutation: AxiomMutation; added: string[][]; edges: number[][] } {
  const added: string[][] = [];
  const edges: number[][] = [];
  const mutation: AxiomMutation = {
    flow: {
      addNode: (pkg: string, version: string) => {
        added.push([pkg, version]);
        return 7; // batch-local iid the SDK would assign
      },
      addEdge: (src: number, dst: number) => {
        edges.push([src, dst]);
      },
    },
  };
  return { mutation, added, edges };
}

function ctxWith(mutation: AxiomMutation, currentInstance: number): AxiomContext {
  const reflection: AxiomReflection = {
    flow: {
      nodes: [],
      edges: [],
      loopEdges: [],
      position: { currentInstance, depth: 0, loopIterations: {}, subflowStackGraphIds: [] },
      graphId: '',
    },
  };
  return {
    log: { debug: () => {}, info: () => {}, warn: () => {}, error: () => {} } satisfies AxiomLogger,
    secrets: { get: (): [string, boolean] => ['', false] } satisfies AxiomSecrets,
    agent: testAgent,
    executionId: 'test-execution-id',
    flowId: 'test-flow-id',
    tenantId: 'test-tenant-id',
    reflection,
    mutation,
  };
}

describe('AddNode', () => {
  // Bug class: node splices the wrong package/version, or never splices at all.
  it('splices identity-demo and wires this node → the new instance', () => {
    const { mutation, added, edges } = recordingMutation();
    const out = addNode(ctxWith(mutation, 3), new Pulse());
    expect(added).toEqual([['axiom-official/identity-demo', '0.1.0']]);
    // Edge wired from the node's own current instance (3) to the new iid (7).
    expect(edges).toEqual([[3, 7]]);
    expect(out).toBeInstanceOf(Pulse);
  });

  // Bug class: node drops the carried text.
  it('carries the Pulse text through unchanged', () => {
    const { mutation } = recordingMutation();
    const input = new Pulse();
    input.setText('hello-mutate');
    const out = addNode(ctxWith(mutation, 0), input);
    expect(out.getText()).toBe('hello-mutate');
  });
});
