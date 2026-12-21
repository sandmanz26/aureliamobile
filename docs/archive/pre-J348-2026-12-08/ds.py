import sys
p = sys.argv[1]
s = open(p).read()
def rep(a, b):
    global s
    assert s.count(a) == 1, a
    s = s.replace(a, b)
rep(''' * "Connect more accounts", and Next shows what the first sync found.
 */
export function DataSourcesV6({ onRequest }: { onRequest: () => void }) {''', ''' * "Connect more accounts", and Next shows what the first sync found.
 *
 * `simple` (design v8, U222, J311): a headline and one sentence; the privacy
 * note folds into it. Same list, same connect flow.
 */
export function DataSourcesV6({ onRequest, simple = false }: { onRequest: () => void; simple?: boolean }) {''')
rep('''          <h2 className="text-[20px] font-medium leading-[26px] text-text-primary">Connected accounts</h2>
          <p className="text-[14px] font-light leading-[20px] text-text-secondary">
            {connected.length} of {V6_SOURCES.length} connected · only you see this
          </p>''', '''          <h2 className={simple ? 'text-[28px] font-semibold leading-[34px] text-text-primary' : 'text-[20px] font-medium leading-[26px] text-text-primary'}>
            {simple ? 'Your apps' : 'Connected accounts'}
          </h2>
          <p className="text-[14px] font-light leading-[20px] text-text-secondary">
            {simple ? 'Aurelia reads summaries only. Only you see them.' : `${connected.length} of ${V6_SOURCES.length} connected · only you see this`}
          </p>''')
rep('''      <p className="text-[12px] leading-[18px] text-text-secondary">
        Aurelia reads summaries, never raw messages or calendar titles. Tap a check to disconnect; what it read is deleted.
      </p>''', '''      {!simple && (
        <p className="text-[12px] leading-[18px] text-text-secondary">
          Aurelia reads summaries, never raw messages or calendar titles. Tap a check to disconnect; what it read is deleted.
        </p>
      )}''')
rep('''          <span className="block text-[14px] font-medium leading-[20px] text-text-primary">Don’t see your device or app?</span>
          <span className="block text-[12px] leading-[16px] text-text-secondary">Tell us what you’d like to see next</span>''', '''          <span className="block text-[14px] font-medium leading-[20px] text-text-primary">{simple ? 'Missing an app?' : 'Don’t see your device or app?'}</span>
          {!simple && <span className="block text-[12px] leading-[16px] text-text-secondary">Tell us what you’d like to see next</span>}''')
open(p, 'w').write(s)
