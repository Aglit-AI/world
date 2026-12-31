// Shared by the WebMCP adapter and the loopback MCP server.
const number = (minimum, maximum) => ({ type: 'number', minimum, maximum });
const text = maxLength => ({ type: 'string', minLength: 1, maxLength });
const coordinate = number(-1e7, 1e7);
const heading = number(0, 360);
function tool(name, description, properties = {}, required = []) {
  return { name, description, inputSchema: { type: 'object', properties, required, additionalProperties: false } };
}
export const tools = [
  tool('get_player_state', 'Read guest mode, build, coordinates, camera, focus and available interactions.'),
  tool('start_play', 'Press the standard Play button in the isolated Solo preview. Never accepts terms.'),
  tool('teleport', 'Move the guest to ground at World x,z metres in this loaded area. Heading is clockwise from north.',
    { x: coordinate, z: coordinate, heading }, ['x','z']),
  tool('look_at', 'Face a heading in degrees or a target x,z. Optional pitch in degrees, positive down.',
    { heading, x: coordinate, z: coordinate, pitch: number(-68,68) }),
  tool('get_visible_objects', 'Nearby interactables and characters in the camera frustum, sorted by distance. Occlusion is not tested.',
    { radius: number(1,300) }),
  tool('capture_view', 'Capture the rendered guest game canvas only as JPEG. Excludes menus and other tabs.'),
  tool('interact', 'Use the current enabled action only if its ID matches get_player_state.focus.id.',
    { id: text(256) }, ['id']),
  tool('send_message', 'Post to this private QA transcript. Prefix @aglit to request work via Staging only in a chat-enabled preview. Never sends multiplayer chat.',
    { message: text(1500) }, ['message']),
  tool('get_chat_history', 'Read up to 40 private QA messages in this tab, including visible replies and final status.')
];

export function validate(name, args) {
  const schema = tools.find(t => t.name === name)?.inputSchema;
  if (!schema || !args || Array.isArray(args) || typeof args !== 'object') throw Error('Invalid command');
  for (const key of schema.required) if (!Object.hasOwn(args, key)) throw Error('Missing ' + key);
  for (const [key,value] of Object.entries(args)) {
    if (!Object.hasOwn(schema.properties,key)) throw Error('Unexpected argument ' + key);
    const spec = schema.properties[key];
    if (spec.type === 'number' ? !Number.isFinite(value) || value < spec.minimum || value > spec.maximum
      : typeof value !== 'string' || !value.trim() || value.length > spec.maxLength) throw Error('Invalid ' + key);
  }
  if (name === 'look_at' && (args.heading === undefined
    ? args.x === undefined || args.z === undefined : args.x !== undefined || args.z !== undefined))
    throw Error('Specify heading or both x and z');
}

