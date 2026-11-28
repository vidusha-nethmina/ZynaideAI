/*
 * ============================================================
 *  ZynAIde — central site configuration
 *  Edit this file to update products, team, contact details,
 *  the form service and social links. No build step required.
 *  Never put private credentials or secret API keys here:
 *  everything in this file is public in the browser.
 * ============================================================
 */
window.ZYNAIDE_CONFIG = {
  site: {
    name: 'ZynAIde',
    // Public URL once deployed, e.g. 'https://zynaide.com' (used for canonical/OG links in README instructions)
    url: '',
    copyrightHolder: 'ZynAIde',
    year: new Date().getFullYear()
  },

  brand: {
    emblem: 'assets/brand/emblem.svg',          // full-colour emblem (vector, transparent)
    emblemSilver: 'assets/brand/emblem-silver.svg',
    wordmark: 'assets/brand/wordmark.png'       // transparent wordmark, recoloured via CSS mask
  },

  /*
   * Product portfolio. Add an object to grow the ecosystem: the roadmap,
   * network visualisation and footer update automatically.
   *   status: 'available' | 'in-development' | 'research-phase' | 'future-concept'
   *   url:    leave '' until the product's own application is live.
   *           Launch buttons only appear when status is 'available' or
   *           'in-development' AND a url is set.
   */
  products: [
    {
      id: 'coco',
      name: 'ZynAIde Coco',
      domain: 'Agriculture',
      tagline: 'Intelligence That Takes Root.',
      summary: 'AI-assisted coconut disease assessment combined with research-based agricultural knowledge, being developed for the Coconut Research Institute of Sri Lanka.',
      status: 'in-development',
      statusLabel: 'First Pilot / In Development',
      url: '',          // e.g. 'https://coco.zynaide.com'
      featured: true,
      motif: 'coco'
    },
    {
      id: 'public',
      name: 'Public Intelligence',
      domain: 'Public sector',
      summary: 'Potential specialised agents supporting institutional knowledge and citizen services.',
      status: 'future-concept',
      url: '',
      motif: 'public'
    },
    {
      id: 'education',
      name: 'Education Intelligence',
      domain: 'Education',
      summary: 'Potential intelligent knowledge assistance and educational support systems.',
      status: 'future-concept',
      url: '',
      motif: 'education'
    },
    {
      id: 'research',
      name: 'Research Intelligence',
      domain: 'Research',
      summary: 'Potential specialised agents supporting research and information retrieval.',
      status: 'future-concept',
      url: '',
      motif: 'research'
    },
    {
      id: 'enterprise',
      name: 'Enterprise Intelligence',
      domain: 'Organisations',
      summary: 'Potential coordinated AI systems supporting organisational workflows.',
      status: 'future-concept',
      url: '',
      motif: 'enterprise'
    }
  ],

  statusLabels: {
    'available': 'Available',
    'in-development': 'In Development',
    'research-phase': 'Research Phase',
    'future-concept': 'Future Concept'
  },

  /*
   * Platform capabilities. status: 'implemented' | 'in-development' | 'planned'
   * Only mark a capability 'implemented' once the team has confirmed it works.
   */
  capabilities: [
    { title: 'Multi-agent orchestration', benefit: 'A coordinator routes each enquiry to the right specialists, so complex questions are handled in steps rather than in one guess.', status: 'planned' },
    { title: 'Knowledge-grounded intelligence', benefit: 'Answers are designed to draw on an organisation’s own approved material, not on the open internet.', status: 'planned' },
    { title: 'Retrieval-Augmented Generation', benefit: 'Relevant passages are retrieved first and the response is written from them, making answers easier to check against their sources.', status: 'planned' },
    { title: 'Multimodal intelligence', benefit: 'Images and text can be understood together, such as a photograph of a leaf alongside a written question.', status: 'planned' },
    { title: 'Institutional knowledge integration', benefit: 'Reports, guidelines and research archives become one searchable source that staff and the public can ask in plain language.', status: 'planned' },
    { title: 'Modular, scalable architecture', benefit: 'New specialist agents and new institutions can be added without rebuilding what already works.', status: 'planned' },
    { title: 'Security and privacy by design', benefit: 'Access controls and data minimisation are considered from the start, not added afterwards.', status: 'planned' },
    { title: 'Human oversight and responsible AI', benefit: 'Uncertain cases are flagged for experts, keeping people in charge of decisions that matter.', status: 'planned' }
  ],

  team: {
    name: 'Team CS-31',
    institution: 'Informatics Institute of Technology, Sri Lanka',
    // photo: path to a portrait (e.g. 'assets/team/arshad.jpg'); shown in monochrome. linkedin: full profile URL.
    members: [
      { name: 'Arshad Mazeer', role: 'Scrum Master & Developer', photo: '', linkedin: 'https://www.linkedin.com/in/arshad-mazeer/' },
      { name: 'Sandupama', role: 'Product Owner, UI/UX Lead & Developer', photo: '', linkedin: 'https://www.linkedin.com/in/sandupama-liyanagama/' },
      { name: 'Sithija', role: 'Developer', photo: '', linkedin: 'https://www.linkedin.com/in/sithija-george-69414732b/' },
      { name: 'Vidusha', role: 'AI/ML Lead & Developer', photo: '', linkedin: 'https://www.linkedin.com/in/vidusha-nethmina/' },
      { name: 'Manasi', role: 'Documentation, Ethics, Marketing & Developer', photo: '', linkedin: 'https://www.linkedin.com/in/m-saundarya-70116b3b3/' }
    ]
  },

  contact: {
    email: '',      // e.g. 'hello@zynaide.com'
    phone: '',      // e.g. '+94 ...'
    location: 'Sri Lanka'
  },

  /*
   * Contact form delivery. Works with any service that accepts a JSON POST
   * and returns a 2xx status, e.g. Formspree ('https://formspree.io/f/xxxxxxx'),
   * Getform, Basin, or your own endpoint. Public form IDs are safe here;
   * secret keys are not.
   * If endpoint is empty, the form opens the visitor's email app addressed to
   * contact.email instead. If both are empty, the form explains that enquiries
   * are not yet open, and nothing is pretended to be sent.
   */
  form: {
    endpoint: '',
    method: 'POST'
  },

  // Leave url empty to hide a link.
  social: [
    { label: 'LinkedIn', url: '' },
    { label: 'GitHub', url: '' },
    { label: 'Instagram', url: '' }
  ]
};
