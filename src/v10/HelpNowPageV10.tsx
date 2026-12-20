import { ArrowLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { PageMeta } from '../components/PageMeta'
import HelpRouteV10 from './HelpRouteV10'

/** /help-now (design v10, U261): "Get help now" from Me and chat. Open without signing in. */
export default function HelpNowPageV10() {
  const navigate = useNavigate()
  return (
    <div className="mx-auto w-full max-w-[402px] px-20 pb-48 pt-16 lg:max-w-[560px] lg:px-24 lg:pt-24">
      <PageMeta title="Get help now" />
      <button type="button" aria-label="Back" onClick={() => navigate(-1)} className="u-press flex size-44 items-center justify-center rounded-12 bg-surface-default text-icon-default shadow-sm">
        <ArrowLeft size={20} />
      </button>
      <div className="mt-24">
        <HelpRouteV10 />
      </div>
    </div>
  )
}
