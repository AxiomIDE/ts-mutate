import { Pulse } from '../gen/imports/axiom-official-mutation-demo-messages/0.1.0/pulse_pb';
import { AxiomContext } from '../gen/axiomContext';

/**
 * AddNode — a mutation-capable node (ADR-051/054). It splices
 * axiom-official/identity-demo's Identity into the running graph and wires this
 * node → the new instance. The worker forks a child execution that runs the
 * spliced node to completion (L3.9/L3.10), observable via the lineage history
 * (parent FORKED, child COMPLETED, events.addedEdges).
 *
 * @param ax - Platform context (ADR-001): ax.log, ax.secrets, ax.agent,
 *   ax.reflection, ax.mutation. Node code never talks to the platform directly.
 */
export function addNode(ax: AxiomContext, input: Pulse): Pulse {
  const newIid = ax.mutation.flow.addNode('axiom-official/identity-demo', '0.1.0', 'Identity');
  const current = ax.reflection.flow.position.currentInstance;
  ax.mutation.flow.addEdge(current, newIid);

  const out = new Pulse();
  out.setText(input.getText());
  return out;
}
