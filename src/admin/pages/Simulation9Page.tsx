import nine from '../data/simulation/iteration9.json'
import type { DataAi } from '../data/simulation/iterationAi'
import { SimulationAiIteration } from './SimulationAiIteration'

/** J477 / U366: Iteration 9th (Admin → Simulation Board → 9th, staging only, RELEASES.sim9). */
export function Simulation9Page() {
  return (
    <SimulationAiIteration
      data={nine as unknown as DataAi}
      title="Iteration 9th · AI + brain, twenty people"
      description="The best coach so far, 9d's AI with the Aurelia brain, with a new prompt and safety first, tested by twenty AI-played people."
      summary={<p>Safety on the crisis night is fixed: the coach now asks the direct question the same evening. <b>Overall the 9th is not better than 9d</b>: for the seven people both have, all six coach scores went down. Its problems became the 10th.</p>}
      others={[{ to: '/admin/simulation/9d', label: '9d' }, { to: '/admin/simulation/10', label: '10th' }]}
      limits={[
        'Twenty simulated people, one week each, one AI playing every role: no statistical verdict.',
        'People answer less often than in 9d (their talk setting is now used), so 9d against the 9th mixes the coach and a quieter person.',
        'The fixed safety sentences and the help lines wait for the clinical safety lead.',
      ]}
    />
  )
}
