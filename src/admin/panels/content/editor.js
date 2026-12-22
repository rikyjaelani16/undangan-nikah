import { createContext, useContext } from 'react';

/** { draft, update(path, value | fn), uploading, track(promiseFactory) } */
export const EditorContext = createContext(null);

export const useEditor = () => useContext(EditorContext);

export const getIn = (target, path) => path.reduce((value, key) => value?.[key], target);

export const setIn = (target, [key, ...rest], value) => {
  const copy = Array.isArray(target) ? [...target] : { ...target };
  copy[key] = rest.length ? setIn(copy[key] ?? {}, rest, value) : value;
  return copy;
};

export const move = (list, from, to) => {
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
};
