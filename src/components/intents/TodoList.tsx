"use client";

import { motion, useReducedMotion } from "motion/react";
import { useContext, useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import type { TodoData } from "@/lib/parse/todo";
import { ListIdContext } from "@/lib/listId";
import { easeOut, spring, tween } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { Placeholder } from "./shared";
import type { CardProps } from "./types";

export function TodoList({ data, interactive }: CardProps<TodoData>) {
  // Ticks are stored per list, so the same item in two lists stays independent.
  const storageKey = `shapeshift:ticks:${useContext(ListIdContext)}`;
  const [done, setDone] = useState<Record<string, boolean>>(() => {
    try {
      return JSON.parse(localStorage.getItem(storageKey) ?? "{}");
    } catch {
      return {};
    }
  });
  const toggle = (key: string, on: boolean) => {
    const next = { ...done, [key]: on };
    setDone(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // Storage full or blocked: keep the ticks for this session.
    }
  };
  const reduce = useReducedMotion();

  return (
    <ul className="flex flex-col">
      {data.items.map((item, i) => {
        // Repeated items ("milk, milk") each get their own tick.
        const tickKey = `${item}#${data.items.slice(0, i).filter((x) => x === item).length}`;
        const checked = Boolean(done[tickKey]);
        const id = `todo-${i}-${item}`;
        return (
          <motion.li
            key={item + i}
            layout="position"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 6, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={reduce ? tween.fade : { ...spring.settle, delay: 0.04 + i * 0.04 }}
            className="flex min-h-10 items-center gap-3 border-b border-border/70 py-2 last:border-b-0"
          >
            <Checkbox
              id={id}
              checked={checked}
              disabled={!interactive}
              onCheckedChange={(v) => toggle(tickKey, v === true)}
            />
            <label htmlFor={id} className={cn("relative text-[15px] leading-[22px] transition-colors duration-200", checked && "text-muted-foreground")}>
              {item}
              <motion.span
                aria-hidden
                className="absolute top-1/2 right-0 left-0 h-px origin-left bg-current"
                initial={false}
                animate={{ scaleX: checked ? 1 : 0 }}
                transition={reduce ? { duration: 0 } : { duration: 0.22, ease: easeOut }}
              />
            </label>
          </motion.li>
        );
      })}
      <li className="flex h-10 items-center">
        <Placeholder insert=", ">Add item</Placeholder>
      </li>
    </ul>
  );
}
