/** Sapaan yang dipakai, kosong bila nama sudah diawali sapaan (mis. "Bapak H. Ahmad"). */
export function greetingFor(g) {
  const gr = (g?.greeting || '').trim();
  const name = (g?.name || '').trim().toLowerCase();
  if (!gr || name.startsWith(gr.toLowerCase() + ' ')) return '';
  return gr;
}

export const originLine = (g) => (g?.organization || '').trim();

export function displayName(g) {
  const gr = greetingFor(g);
  return gr ? `${gr} ${g.name}` : g?.name || '';
}
