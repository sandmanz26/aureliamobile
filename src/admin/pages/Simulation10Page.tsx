import nine from '../data/simulation/iteration9.json'
import ten from '../data/simulation/iteration10.json'
import type { DataAi } from '../data/simulation/iterationAi'
import { SimulationAiIteration } from './SimulationAiIteration'

/** J478 / U367: Iteration 10th (Admin → Simulation Board → 10th, staging only, RELEASES.sim10). */
export function Simulation10Page() {
  return (
    <SimulationAiIteration
      data={ten as unknown as DataAi}
      older={nine as unknown as DataAi}
      title="Iteration 10th · it asks before it offers"
      description="The 9th's nine problems, fixed in a new prompt and seven small rules. The same twenty people in the same week, and seven of them in a new one."
      summary={<p><b>The best coach so far on five of six scores</b>; only empathy stays just under 9d. It sounds more like a person and learns what bothers each one. For Grace, the 9th did better.</p>}
      others={[{ to: '/admin/simulation/9', label: '9th' }, { to: '/admin/simulation/9d', label: '9d' }]}
      limits={[
        'Twenty simulated people, one week each, one AI playing every role: no statistical verdict.',
        'The 10th was written after reading that same week, so a second week was added for seven people; there, empathy went down.',
        'A fault in our own code refused allowed practices for four chats; they were redone from that point and judged again. The first versions are kept.',
        'Showing the full help card less often, the fixed safety sentences and the help lines wait for the clinical safety lead.',
      ]}
    />
  )
}
