// Social proof for the landing (and anywhere else that wants it). Both
// ship empty on purpose: nothing here may be invented. The "Quem estuda
// com o Glossio" section on the landing stays hidden until at least one of
// them has real data, then appears on its own.
//
// LEARNER_COUNT: a real number of registered learners (e.g. from the
// users table), or null. Shown as "N pessoas já estudam com o Glossio".
//
// TESTIMONIALS: real quotes, each { id, quote, name, context }, published
// only with the person's permission. `context` is optional
// (e.g. "Estudando francês há 3 meses").
export const LEARNER_COUNT = null;

export const TESTIMONIALS = [];
