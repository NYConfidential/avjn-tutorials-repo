import { OUTLINE } from "../../test/render";
import { ancestorIds, collectIds, menuIdFor, pathTo } from "./menuPaths";
import { buildMenuTree } from "./menuTree";
import { describe, expect, it } from "vitest";

const ids = collectIds(buildMenuTree(OUTLINE.modules, {}));

describe("menu paths", () => {
    it("opens every level down to an item", () => {
        expect(ancestorIds("13.5.2")).toEqual(["13", "13.5"]);
        expect(pathTo("13.5.2")).toEqual({ "13": true, "13.5": true, "13.5.2": true });
        expect(pathTo(null)).toEqual({});
    });

    it("shows a section the menu doesn't list yet as its topic", () => {
        expect(menuIdFor("1.1.2.3.4", ids)).toBe("1.1.2");
        expect(menuIdFor("9.9", ids)).toBeNull();
        expect(menuIdFor(null, ids)).toBeNull();
    });
});
