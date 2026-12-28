import { apiChosen } from "../../app/data/source";
import { useAppSelector } from "../../app/hooks";
import { Tag } from "../../components/Tag";
import { selectSelectedAssessmentModule, selectSelectedPage } from "../curriculum/curriculumSlice";

/** "(API)" or "(Static)" after a tutorial's title: where what's on the page came from. */
export function HeaderSource() {
    // Whether the files stood in for the API: for the open page once it has loaded, and for the menu until then.
    const fromFiles = useAppSelector((state) => {
        const assessment = selectSelectedAssessmentModule(state);
        const page = state.curriculum.selectedAssessment ? null : selectSelectedPage(state);
        let content;

        if (assessment) {
            const file = assessment.kind === "quizzes" ? assessment.module.quizFile : assessment.module.interviewFile;
            content = file ? state.assessments.byFile[file]?.data : null;
        } else if (page) {
            content = state.lessons.byModuleId[page.module.id]?.content;
        }

        return content ? content.fromFiles === true : state.curriculum.source === "api-failed";
    });

    return (
        <Tag name="HeaderSource">
            <span className="header-source">({apiChosen() && !fromFiles ? "API" : "Static"})</span>
        </Tag>
    );
}
