import { RECIPES, PREP_CALCULATORS, DIP_RECIPES, BLEND_RECIPES } from "@/lib/cookbook";
import { PageHeader } from "@/components/page-header";
import { SectionLabel } from "@/components/section-label";
import { CookbookList } from "./cookbook-list";
import { PrepCalculatorList } from "./prep-list";
import { DipRecipeList } from "./dip-list";
import { BlendRecipeList } from "./blend-list";

export default function CookbookPage() {
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-4">
        <PageHeader
          title="Cookbook"
          description="Production recipes, scalable by their anchor ingredient."
        />
        <CookbookList recipes={RECIPES} />
      </div>

      <div className="flex flex-col gap-4">
        <div>
          <SectionLabel>Sub-recipes</SectionLabel>
          <h2 className="mt-1 text-lg font-bold tracking-tight">Prep &amp; base ingredients</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Used elsewhere in production — not scaled by dough units.
          </p>
        </div>
        <PrepCalculatorList items={PREP_CALCULATORS} />
      </div>

      <div className="flex flex-col gap-4">
        <div>
          <SectionLabel>Sauces</SectionLabel>
          <h2 className="mt-1 text-lg font-bold tracking-tight">Dips</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Scaled by their anchor ingredient, yield shown in cups.
          </p>
        </div>
        <DipRecipeList recipes={DIP_RECIPES} />
      </div>

      <div className="flex flex-col gap-4">
        <div>
          <SectionLabel>Seasonings</SectionLabel>
          <h2 className="mt-1 text-lg font-bold tracking-tight">Seasonings / Shakers</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Scaled by their anchor ingredient, yield shown in grams and batches.
          </p>
        </div>
        <BlendRecipeList recipes={BLEND_RECIPES} />
      </div>
    </div>
  );
}
