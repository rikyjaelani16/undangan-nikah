import { createContext, useContext } from 'react';
import { defaultContent } from '../lib/content';

export const ContentContext = createContext(defaultContent);

export const useContent = () => useContext(ContentContext);
