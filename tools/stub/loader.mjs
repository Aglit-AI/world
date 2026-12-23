// node --import ./tools/stub/register.mjs ...  maps the bare specifier 'three' to the stub.
export async function resolve(specifier, context, next) { if (specifier === 'three') return { url: new URL('./three-stub.mjs', import.meta.url).href, shortCircuit: true }; return next(specifier, context); }
