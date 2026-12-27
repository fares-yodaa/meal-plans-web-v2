import { Link, useParams } from 'react-router-dom';
import { useLoad } from '../useLoad.js';
import { ErrorMessage, Loading } from '../components/Status.jsx';
import GeneratedPlan from '../components/GeneratedPlan.jsx';
import ManualPlan from '../components/ManualPlan.jsx';

export default function PlanDetailPage() {
  const { id } = useParams();
  const { data, error, setData } = useLoad('/api/plans/' + id);

  if (error) {
    return (
      <section>
        <p><Link className="back-link" to="/plans">Back to My Plans</Link></p>
        <ErrorMessage>{error}</ErrorMessage>
      </section>
    );
  }
  if (!data || String(data.plan.id) !== id) {
    return <Loading>Loading plan...</Loading>;
  }

  return data.plan.source === 'manual'
    ? <ManualPlan key={id} initialData={data} />
    : <GeneratedPlan key={id} data={data} onChange={setData} />;
}
