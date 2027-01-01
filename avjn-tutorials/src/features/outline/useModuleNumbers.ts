import { useAppSelector } from "../../app/hooks";
import type { RootState } from "../../app/store";
import { tutorial } from "../../app/tutorials";
import { createSelector } from "@reduxjs/toolkit";

const selectModuleNumbers = createSelector(
    [(state: RootState) => state.curriculum.data?.modules],
    (modules) => new Map(modules?.map(({ id, order }) => [id, String(order).padStart(2, "0")])),
);

/** Formats the module segment for display only. Keep the original ID for lookup and navigation. */
export function useModuleNumbers() {
    const numbers = useAppSelector((state) => (tutorial.id === "typescript" ? selectModuleNumbers(state) : null));

    return (id: string) => {
        const moduleId = id.split(".")[0];
        const number = numbers?.get(moduleId);
        return number ? number + id.slice(moduleId.length) : id;
    };
}
