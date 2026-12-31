const COMPANIES: Readonly<Record<string, readonly string[]>> = { Electricity: ["Ceylon Electricity Board", "Lanka Electricity Company (LECO)"], Water: ["National Water Supply and Drainage Board"], "Phone and internet": ["SLT-Mobitel", "Dialog Axiata", "Hutch"], Television: ["Dialog Television", "PEO TV"], Insurance: ["Sri Lanka Insurance", "Ceylinco Life", "AIA Insurance", "Union Assurance"], Education: ["University fees", "School fees", "Exam fees"] };

export const BILL_TYPES = Object.keys(COMPANIES);

export const companiesOf = (category: string): readonly string[] => COMPANIES[category] ?? [];
