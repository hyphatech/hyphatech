import { slideWords } from "./reveal";

for (const words of document.querySelectorAll<HTMLElement>(".k-hero-words")) slideWords(words, 180);
