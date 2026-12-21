// J434: retention = chapters played by the ten (rule v3's second co-primary).
export default { id: 'retention', title: 'Retention: chapters played, all ten people', since: '7th (J434)', request: 'J434', field: 'played', up: true, role: 'primary', digits: 2, formula: "Chapters played by all ten people together in the run's days.", expr: 'played = Σ_p chapters_played(p)' }
