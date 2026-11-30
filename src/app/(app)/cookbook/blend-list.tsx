"use client";

import { useState } from "react";
import { ChevronRight } from "lucide-react";
import { Card, CardAction, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { BlendRecipe } from "@/lib/cookbook";
import { BlendDetail } from "./blend-detail";

export function BlendRecipeList({ recipes }: { recipes: BlendRecipe[] }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  return (
    <div className="flex flex-col gap-3">
      {recipes.map((recipe) => {
        const selected = recipe.id === selectedId;
        return (
          <Card key={recipe.id}>
            <CardHeader
              className={cn(
                "cursor-pointer select-none",
                selected && "border-b pb-(--card-spacing)",
              )}
              onClick={() => setSelectedId(selected ? null : recipe.id)}
            >
              <CardTitle>{recipe.name}</CardTitle>
              <CardDescription>{recipe.category}</CardDescription>
              <CardAction>
                <ChevronRight
                  className={cn(
                    "size-4 text-muted-foreground transition-transform",
                    selected && "rotate-90",
                  )}
                />
              </CardAction>
            </CardHeader>
            {selected ? <BlendDetail recipe={recipe} /> : null}
          </Card>
        );
      })}
    </div>
  );
}
