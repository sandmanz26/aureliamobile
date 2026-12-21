        <div className="flex flex-wrap items-center gap-6" role="group" aria-label="Function" data-akp-functions>
          <Chip on={!fns.length} onClick={() => { setFns([]); setDim('all'); setLimit(PAGE) }}>
            All functions
          </Chip>
          {UNIVERSAL_FUNCTIONS.map((f) => (
            <Chip key={f} on={fns.includes(f)} dot={<Mark look={FAMILY_LOOK[FUNCTION_FAMILY[f]]} />} onClick={() => toggleFn(f)}>
              {f}
            </Chip>
          ))}
        </div>
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-6" data-akp-filters>
          <Select label="Dimension" value={dim} onChange={reset(setDim)} options={[['all', 'All'], ...dims.map((d) => [d, d] as [string, string])]} />
          <Select label="Layer" value={uLayer} onChange={reset(setULayer)} options={[['all', 'All'], ...UNIVERSAL_LAYERS.map((l) => [l, l] as [string, string])]} />
          <Select label="Media" value={media} onChange={reset(setMedia)} options={[['all', 'All'], ...MEDIA.map((m) => [m, cap(m)] as [string, string]), ['none', 'None']]} />
          <Select label="Source" value={src} onChange={reset(setSrc)} options={[['all', 'All'], ['file', 'From file'], ['drafted', 'Drafted by us']]} />
          <Select label="Set" value={set} onChange={(v) => { setSet(v); setLimit(PAGE) }} options={[['all', 'All AKPs'], ['foundation', `Foundation 1,000 (${s.foundation.toLocaleString('en')})`], ['outside', 'Outside the foundation']]} />
          <Select label="Status" value={status} onChange={reset(setStatus)} options={[['all', 'All'], ['draft', 'Draft'], ['reviewed', 'Reviewed'], ['approved', 'Approved'], ['edited', 'Edited in the admin'], ['deleted', 'Deleted (restorable)']]} />
        </div>
        <button type="button" aria-expanded={oldNames} onClick={() => setOldNames(!oldNames)} className="self-start text-12 font-medium text-adm-ink underline decoration-adm-axis underline-offset-2 hover:decoration-adm-ink" data-akp-old-names>
          {oldNames ? 'Hide old names' : 'Old names (family, old layer, modality)'}
        </button>
        {oldNames && (
          <div className="flex min-w-0 flex-col gap-8 rounded-8 border border-adm-line p-10" data-akp-old-filters>
            <div className="flex flex-wrap items-center gap-6" role="group" aria-label="Family (old name)">
              <Chip on={!families.length} onClick={() => reset(setFamilies)([])}>
                All families
              </Chip>
              {FAMILIES.map((f) => (
                <Chip key={f} on={families.includes(f)} dot={<Mark look={FAMILY_LOOK[f]} />} onClick={() => toggleFamily(f)}>
                  {FAMILY[f].label}
                </Chip>
              ))}
            </div>
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
              <Select label="Old layer" value={layer} onChange={reset(setLayer)} options={[['all', 'All'], ...layers.map((l) => [l, l] as [string, string])]} />
              <Select label="Modality" value={modality} onChange={reset(setModality)} options={[['all', 'All'], ...MODALITY_LIST.map((m) => [m, m === '—' ? 'None' : m] as [string, string])]} />
            </div>
          </div>
        )}
