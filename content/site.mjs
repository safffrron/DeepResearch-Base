// Everything the site knows about its own structure lives here. Edit this file to rename,
// reorder, add or remove topics and chapters, then run `npm run build`.
//
//   slug     the address, e.g. foundations/linear-algebra/
//   name     what readers see
//   line     one plain sentence under the name
//   scene    a topic's landscape, from src/img/scenes/ (and alt, a description of it)
//   focus    which part of the landscape to keep on narrow screens, 0 left to 1 right
//   rises    how much of the picture's height the landscape fills; the rest is empty sky
//   cloud    where the largest cloud is when the page opens, 0 left to 1 right
//   hue      the color of its links, ticks and stars, by day and by night
//   puzzles  true if a chapter is ticked off puzzle by puzzle instead of section by section
//   needs    the chapters it builds on, only the nearest ones: what those build on is understood
//
// The sections of each chapter, and what is in them, are in outline.mjs.
//
// A chapter counts as written as soon as this file exists:
//   content/chapters/<topic>/<chapter>.html

export const site = {
  title: 'DeepResearch Base',
  url: 'https://safffrron.github.io/DeepResearch-Base/',
  basePath: '/DeepResearch-Base/',
  headline: 'Deep learning research, from the base up',
  lede: 'Long, interactive explainers on everything I want to know by heart, written as I learn it.',
  description: 'Deep learning research, from the base up. Long, interactive explainers by Kislay Aditya Oj on the mathematics, the models, the systems and the decisions.',
  author: 'Kislay Aditya Oj',
  authorUrl: 'https://safffrron.github.io/',
  about: 'Written by Kislay Aditya Oj, who is doing an MS by Research in computer science at IIT Bombay.',
  repo: 'https://github.com/safffrron/DeepResearch-Base',
  links: [
    ['Home page', 'https://safffrron.github.io/'],
    ['GitHub', 'https://github.com/safffrron'],
    ['Google Scholar', 'https://scholar.google.com/citations?hl=en&user=58uDMx8AAAAJ'],
    ['X', 'https://x.com/blindlamp'],
  ],
};

export const topics = [
  {
    slug: 'foundations',
    name: 'Foundations',
    line: 'The mathematics the rest is written in.',
    scene: 'foundations',
    alt: 'The columns of an old temple on a hill, with mountains far behind.',
    focus: 0.72,
    rises: 0.95,
    cloud: 0.6,
    hue: ['#b7791f', '#c79324'],
    chapters: [
      { slug: 'proofs-and-counting', name: 'Proofs and counting', line: 'How to be sure of something, and how to count without listing.', needs: [] },
      { slug: 'calculus', name: 'Calculus', line: 'Rates of change, areas, and series that stand in for functions.', needs: [] },
      { slug: 'real-analysis', name: 'Real analysis', line: 'Limits, continuity and compactness, done carefully.', needs: ['foundations/proofs-and-counting', 'foundations/calculus'] },
      { slug: 'linear-algebra', name: 'Linear algebra', line: 'Vectors, subspaces, projections and least squares.', needs: [] },
      { slug: 'eigenvalues-and-svd', name: 'Eigenvalues and the SVD', line: 'What a matrix really does, one direction at a time.', needs: ['foundations/linear-algebra'] },
      { slug: 'multivariable-calculus', name: 'Multivariable and matrix calculus', line: 'Gradients, Hessians, and the chain rule behind backpropagation.', needs: ['foundations/calculus', 'foundations/eigenvalues-and-svd'] },
      { slug: 'fourier-and-differential-equations', name: 'Fourier analysis and differential equations', line: 'Breaking signals into waves, and following systems through time.', needs: ['foundations/real-analysis', 'foundations/eigenvalues-and-svd'] },
      { slug: 'numerical-methods', name: 'Numerical methods', line: 'What goes wrong when real numbers meet a real computer.', needs: ['foundations/calculus', 'foundations/eigenvalues-and-svd'] },
      { slug: 'optimisation', name: 'Optimisation', line: 'Going downhill, from gradient descent to duality and Adam.', needs: ['foundations/multivariable-calculus'] },
    ],
  },
  {
    slug: 'uncertainty',
    name: 'Uncertainty',
    line: 'How to reason when you can’t be sure.',
    scene: 'uncertainty',
    alt: 'Hot-air balloons drifting over a misty valley at sunrise.',
    focus: 0.62,
    rises: 0.82,
    cloud: 0.72,
    hue: ['#7c5ed2', '#9d86f0'],
    chapters: [
      { slug: 'probability', name: 'Probability', line: 'Events, conditioning, and the distributions that keep turning up.', needs: ['foundations/proofs-and-counting', 'foundations/calculus', 'foundations/multivariable-calculus'] },
      { slug: 'expectation-and-limits', name: 'Expectation, limits and measure', line: 'Why averages settle down, and what probability is underneath.', needs: ['uncertainty/probability', 'foundations/real-analysis', 'foundations/multivariable-calculus'] },
      { slug: 'statistics', name: 'Statistics', line: 'From a sample to a claim, with an honest error bar.', needs: ['uncertainty/expectation-and-limits'] },
      { slug: 'experiments-and-causality', name: 'Experiments and causality', line: 'Telling what caused something from what merely came with it.', needs: ['uncertainty/statistics'] },
      { slug: 'stochastic-processes', name: 'Stochastic processes', line: 'Markov chains, arrivals, martingales and Brownian motion.', needs: ['uncertainty/expectation-and-limits'] },
      { slug: 'information-theory', name: 'Information theory', line: 'Entropy, divergence and the limits of compression.', needs: ['uncertainty/expectation-and-limits'] },
      { slug: 'bayesian-inference', name: 'Bayesian inference', line: 'Updating beliefs by exact formulas, sampling and variational bounds.', needs: ['uncertainty/statistics', 'uncertainty/stochastic-processes', 'uncertainty/information-theory'] },
    ],
  },
  {
    slug: 'learning',
    name: 'Learning',
    line: 'Why fitting the data you have says anything about the data you don’t.',
    scene: 'learning',
    alt: 'A path winding up a round hill to a single tree in blossom, with one person walking up it.',
    focus: 0.7,
    rises: 0.95,
    cloud: 0.92,
    hue: ['#da537f', '#db5476'],
    chapters: [
      { slug: 'supervised-learning', name: 'Supervised learning', line: 'Regression, trees, kernels and the other classics.', needs: ['uncertainty/statistics', 'foundations/optimisation'] },
      { slug: 'evaluating-models', name: 'Evaluating models', line: 'Splits, metrics and calibration, and the ways they mislead.', needs: ['learning/supervised-learning'] },
      { slug: 'unsupervised-learning', name: 'Unsupervised learning', line: 'Clusters, components and structure without labels.', needs: ['learning/supervised-learning'] },
      { slug: 'neural-networks', name: 'Neural networks', line: 'Backpropagation, initialisation, normalisation, and getting one to train.', needs: ['learning/supervised-learning', 'uncertainty/information-theory'] },
      { slug: 'learning-theory', name: 'Learning theory', line: 'How much data is enough, and what complexity costs.', needs: ['learning/neural-networks', 'foundations/fourier-and-differential-equations'] },
    ],
  },
  {
    slug: 'modelling',
    name: 'Modelling',
    line: 'The shapes a model can take, and what each one is good for.',
    scene: 'modelling',
    alt: 'A mountain and a small sailing boat, both reflected in still water.',
    focus: 0.5,
    rises: 0.74,
    cloud: 0.93,
    hue: ['#0494a1', '#1faeb0'],
    chapters: [
      { slug: 'convolution-and-vision', name: 'Convolution and vision', line: 'Locality, weight sharing, and how a network sees.', needs: ['learning/neural-networks'] },
      { slug: 'sequence-models-and-attention', name: 'Sequence models and attention', line: 'From recurrent networks to transformers.', needs: ['learning/neural-networks'] },
      { slug: 'representation-learning', name: 'Representation learning', line: 'Features that transfer, with and without labels.', needs: ['learning/unsupervised-learning', 'modelling/convolution-and-vision', 'modelling/sequence-models-and-attention'] },
      { slug: 'generative-models', name: 'Generative models', line: 'VAEs, flows and GANs, and how to judge what they make.', needs: ['modelling/representation-learning', 'uncertainty/bayesian-inference'] },
      { slug: 'energy-and-diffusion', name: 'Energy-based models and diffusion', line: 'Shaping an energy landscape, and walking from noise to data.', needs: ['modelling/generative-models', 'foundations/fourier-and-differential-equations'] },
      { slug: 'language-models', name: 'Language models', line: 'Scaling laws, pretraining, and everything that happens after it.', needs: ['modelling/sequence-models-and-attention', 'decisions/reinforcement-learning'] },
      { slug: 'reasoning-retrieval-and-agents', name: 'Reasoning, retrieval and agents', line: 'Getting a language model to think, look things up and act.', needs: ['modelling/language-models'] },
    ],
  },
  {
    slug: 'decisions',
    name: 'Decisions',
    line: 'Models that act, and learn from what happens next.',
    scene: 'decisions',
    alt: 'A lighthouse on a cliff above the sea.',
    focus: 0.8,
    rises: 0.93,
    cloud: 0.58,
    hue: ['#3d69d4', '#6493fc'],
    chapters: [
      { slug: 'bandits-and-mdps', name: 'Bandits and Markov decision processes', line: 'Exploring, planning, and the Bellman equations.', needs: ['uncertainty/stochastic-processes'] },
      { slug: 'reinforcement-learning', name: 'Reinforcement learning', line: 'Learning values and policies from reward alone.', needs: ['decisions/bandits-and-mdps', 'learning/neural-networks'] },
      { slug: 'world-models-and-games', name: 'World models, planning and games', line: 'Imagining what happens next, alone or against someone else.', needs: ['decisions/reinforcement-learning', 'modelling/representation-learning'] },
      { slug: 'offline-and-imitation-learning', name: 'Offline and imitation learning', line: 'Learning to act from old logs, demonstrations and preferences.', needs: ['decisions/reinforcement-learning'] },
    ],
  },
  {
    slug: 'systems',
    name: 'Systems',
    line: 'What it takes to run all of this on real hardware.',
    scene: 'systems',
    alt: 'A train crossing a long stone viaduct above a misty valley.',
    focus: 0.62,
    rises: 0.6,
    cloud: 0.64,
    hue: ['#b63f27', '#ed6f66'],
    chapters: [
      { slug: 'algorithms', name: 'Algorithms and data structures', line: 'Getting the right answer, in time, without wasting memory.', needs: ['foundations/proofs-and-counting'] },
      { slug: 'cpp', name: 'C++', line: 'Memory, ownership and layout, close to the machine.', needs: [] },
      { slug: 'computer-architecture', name: 'Computer architecture', line: 'Caches, pipelines, and why moving data costs more than computing on it.', needs: ['systems/cpp'] },
      { slug: 'operating-systems-networks-and-databases', name: 'Operating systems, networks and databases', line: 'Everything between your code and the rest of the world.', needs: ['systems/algorithms', 'systems/computer-architecture'] },
      { slug: 'gpu-programming', name: 'GPU programming', line: 'Warps, shared memory, and kernels that keep a GPU busy.', needs: ['systems/computer-architecture', 'modelling/sequence-models-and-attention'] },
      { slug: 'training-at-scale', name: 'Training at scale', line: 'Mixed precision, sharding, and many chips that agree.', needs: ['systems/gpu-programming', 'foundations/numerical-methods'] },
      { slug: 'efficiency', name: 'Efficiency', line: 'Sparse attention, KV cache compression, quantisation, and models that fit.', needs: ['systems/training-at-scale'] },
    ],
  },
  {
    slug: 'quant-puzzles',
    puzzles: true,
    name: 'Quant puzzles',
    line: 'Interview problems, sorted by the idea that solves them.',
    scene: 'puzzles',
    alt: 'A hedge maze on a hillside with a small round temple in the middle, and someone who has found the way there.',
    focus: 0.66,
    rises: 0.86,
    cloud: 0.62,
    hue: ['#4f9e42', '#549a24'],
    chapters: [
      { slug: 'conditional-probability', name: 'Conditional probability and Bayes', line: 'What you learn depends on how you came to learn it.', needs: ['uncertainty/probability'] },
      { slug: 'counting-and-permutations', name: 'Counting, urns and permutations', line: 'Symmetry does most of the work.', needs: ['uncertainty/probability'] },
      { slug: 'expectation', name: 'Expectation', line: 'Add up simple pieces, even when they depend on each other.', needs: ['uncertainty/probability'] },
      { slug: 'geometric-probability', name: 'Geometric probability', line: 'Broken sticks, random points, and pictures that solve them.', needs: ['uncertainty/expectation-and-limits'] },
      { slug: 'random-walks-and-waiting', name: 'Random walks and waiting times', line: 'Take one step, then write down what is left.', needs: ['quant-puzzles/expectation', 'uncertainty/stochastic-processes'] },
      { slug: 'games-and-betting', name: 'Stopping, games and betting', line: 'When to stop, how to play, and what to pay.', needs: ['quant-puzzles/expectation'] },
      { slug: 'hats-and-liars', name: 'Hats, liars and common knowledge', line: 'What everyone knows that everyone knows.', needs: ['foundations/proofs-and-counting'] },
      { slug: 'weighing-and-searching', name: 'Weighing, searching and codes', line: 'How much can one question tell you?', needs: ['foundations/proofs-and-counting'] },
      { slug: 'invariants-and-pigeonholes', name: 'Invariants, colourings and pigeonholes', line: 'Find the thing that never changes.', needs: ['foundations/proofs-and-counting'] },
      { slug: 'quick-thinking', name: 'Quick thinking and estimation', line: 'Rates, clocks, big numbers and trick questions.', needs: ['foundations/calculus'] },
      { slug: 'mock-interviews', name: 'Mock interviews', line: 'Mixed problems against the clock, then a simulation to check.', needs: ['quant-puzzles/conditional-probability', 'quant-puzzles/counting-and-permutations', 'quant-puzzles/geometric-probability', 'quant-puzzles/random-walks-and-waiting', 'quant-puzzles/games-and-betting'], puzzles: false },
    ],
  },
];
