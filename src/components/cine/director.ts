/**
 * Turns scroll position into "which two forms, how far between, and which tone".
 * Scenes are ordinary elements marked with data-form; nothing here is tied to a
 * particular layout, so sections can be added or reordered freely.
 */
import type { FormName } from "./shapes";
import type { WorldState } from "./world";

interface Mark {
  form: FormName;
  tone: string;
  key: string;
  top: number;
  bottom: number;
  from: number;
  to: number;
}

export interface Cue extends WorldState {
  tone: string;
  key: string;
}

export function measure(root: HTMLElement): Mark[] {
  const view = window.innerHeight;
  return Array.from(root.querySelectorAll<HTMLElement>("[data-form]")).flatMap((el) => {
    const box = el.getBoundingClientRect();
    if (box.height === 0) return [];
    const top = box.top + window.scrollY;
    const bottom = top + box.height;
    const ease = Math.min(box.height * 0.26, view * 0.42);
    return [
      {
        form: el.dataset["form"] as FormName,
        tone: el.dataset["tone"] ?? "dark",
        key: el.dataset["key"] ?? "",
        top,
        bottom,
        from: top + ease,
        to: bottom - ease,
      },
    ];
  });
}

/** `y` is the document position of the middle of the screen. */
export function cueAt(marks: Mark[], y: number): Cue | null {
  const first = marks[0];
  if (!first) return null;
  let i = marks.findIndex((m) => y < m.bottom);
  if (i === -1) i = marks.length - 1;
  const here = marks[i]!;
  const local = Math.min(1, Math.max(0, (y - here.top) / (here.bottom - here.top)));

  const between = (a: Mark, b: Mark): Cue => {
    const mix = Math.min(1, Math.max(0, (y - a.to) / Math.max(1, b.from - a.to)));
    const lead = mix < 0.5 ? a : b;
    return { from: a.form, to: b.form, mix, local, tone: lead.tone, key: lead.key };
  };
  const next = marks[i + 1];
  const previous = marks[i - 1];
  if (y > here.to && next) return between(here, next);
  if (y < here.from && previous) return between(previous, here);
  return { from: here.form, to: here.form, mix: 0, local, tone: here.tone, key: here.key };
}
