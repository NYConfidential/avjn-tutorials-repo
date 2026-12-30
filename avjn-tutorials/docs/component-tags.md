# Component tags

Every main part of the app carries a `data-component` attribute, on the live site too. It is the dotted path of what
renders what, for example:

```
App.Main.LessonPage.NodeView.SubsectionView.Header.Heading.LevelLabel
```

## Using them

- **Find a part's code:** right-click it in the browser, choose Inspect and read `data-component` on the element or
  the nearest one above it. In React DevTools it shows in the element's props.
- **Find a part on the page:** in the Elements tab, press Ctrl+F and search for
  `[data-component$=".SkipButton"]` (ends with that name) or `[data-component*=".SubsectionView."]` (anything inside).
- **In the code:** search for `name="SkipButton"`, or open the file below.

A name that matches a file or function is that React component (`SubsectionView`). Other names are a single element
inside the nearest component before them (`Heading`, `Controls`, the buttons). A component that
nests itself, such as `TreeItem`, appears once.

## Where each name is

| File (under `src/`)                        | Tags                                                                                                                                                              |
| ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `App.tsx`                                  | App, Header, SidebarToggle, TitleButton, HomeLink, SearchButton, Sidebar, Main                                                                                    |
| `components/ApiWaitPrompt.tsx`             | ApiWaitPrompt                                                                                                                                                     |
| `components/BackBadge.tsx`                 | BackBadge                                                                                                                                                         |
| `components/Description.tsx`               | Description                                                                                                                                                       |
| `components/Dialog.tsx`                    | Dialog, Header, CloseButton, Body, Footer                                                                                                                         |
| `components/FontControl.tsx`               | FontControl                                                                                                                                                       |
| `components/LoadFailed.tsx`                | LoadFailed                                                                                                                                                        |
| `components/StatusMessage.tsx`             | StatusMessage                                                                                                                                                     |
| `components/UpdateBar.tsx`                 | UpdateBar, RefreshButton                                                                                                                                          |
| `features/assessments/AssessmentPage.tsx`  | AssessmentPage, Breadcrumb, Heading                                                                                                                               |
| `features/assessments/InterviewPage.tsx`   | InterviewPage, Toolbar, TopicInterview, ShowAllButton, InterviewCard, RevealButton, Answer, Rating, RatingButton, TryAgainButton                                  |
| `features/assessments/PracticePanel.tsx`   | PracticePanel, Header, CloseButton, Body                                                                                                                          |
| `features/assessments/QuizRunner.tsx`      | QuizRunner, AllQuizzesButton, Score, StartOverButton, Summary, QuestionView, Option, CheckButton, Feedback, TryAgainButton                                        |
| `features/assessments/QuizzesPage.tsx`     | QuizzesPage, QuizCard, StartButton                                                                                                                                |
| `features/assessments/RelatedLinks.tsx`    | RelatedLinks, RelatedLink                                                                                                                                         |
| `features/assessments/SectionPractice.tsx` | QuizButton, InterviewButton, SectionPractice                                                                                                                      |
| `features/assessments/Sources.tsx`         | Sources                                                                                                                                                           |
| `features/assessments/TopicPractice.tsx`   | TopicPractice, Card, OpenButton                                                                                                                                   |
| `features/code/CodeFullScreen.tsx`         | CodeFullScreen, WrapToggle, CloseButton                                                                                                                           |
| `features/code/CodePanel.tsx`              | CodePanel, Caption, CollapseButton, Code, Output                                                                                                                  |
| `features/code/FullScreenButton.tsx`       | FullScreenButton                                                                                                                                                  |
| `features/content/HeaderSource.tsx`        | HeaderSource                                                                                                                                                      |
| `features/curriculum/BulkActions.tsx`      | BulkActions, ExpandAllButton, CollapseAllButton                                                                                                                   |
| `features/curriculum/CurriculumTree.tsx`   | CurriculumTree                                                                                                                                                    |
| `features/curriculum/MenuRow.tsx`          | Title                                                                                                                                                             |
| `features/curriculum/TreeItem.tsx`         | TreeItem, Row, Toggle, Loading                                                                                                                                    |
| `features/discuss/DiscussWithClaude.tsx`   | DiscussWithClaude, Button, Menu, MenuItem                                                                                                                         |
| `features/home/HomePage.tsx`               | HomePage, Header, TutorialCard                                                                                                                                    |
| `features/layout/HeaderMore.tsx`           | HeaderMore                                                                                                                                                        |
| `features/layout/Splitter.tsx`             | Splitter                                                                                                                                                          |
| `features/lessons/BackToTop.tsx`           | BackToTop                                                                                                                                                         |
| `features/lessons/Introduction.tsx`        | Introduction                                                                                                                                                      |
| `features/lessons/LessonOverview.tsx`      | LessonOverview, TopicLink                                                                                                                                         |
| `features/lessons/LessonPage.tsx`          | NodeView, Heading, Breadcrumb, LessonPage                                                                                                                         |
| `features/lessons/PageNav.tsx`             | NextButton, PageNav                                                                                                                                               |
| `features/lessons/SkipButton.tsx`          | SkipButton                                                                                                                                                        |
| `features/lessons/SubsectionView.tsx`      | TypeLink, SubsectionView, Header, Heading, TitleButton, Controls, Explanation, TypeRefs, Pitfalls, Sources, End                                                   |
| `features/lessons/TopicTypes.tsx`          | TopicTypes, Header, ToggleButton, ExpandAllButton, Type, Bar, BackButton                                                                                          |
| `features/lessons/TypeDescription.tsx`     | TypeDescription, DescriptionToggle                                                                                                                                |
| `features/narration/ListenButton.tsx`      | PlayButton, PauseButton, StopButton, ListenButton                                                                                                                 |
| `features/options/ApiWaitField.tsx`        | ApiWaitField                                                                                                                                                      |
| `features/options/AppFields.tsx`           | AppFields, ShowFields, ThemeField, HeadColorField, AppActions, SystemDefaultField                                                                                 |
| `features/options/ApplyConfirmDialog.tsx`  | ApplyConfirmDialog, SetDefaultConfirmDialog                                                                                                                       |
| `features/options/CodeFields.tsx`          | CodeWidthField, CodeCommentsField, CodeLinesField, CodeFullScreenField                                                                                            |
| `features/options/ContentWidthField.tsx`   | ContentWidthField                                                                                                                                                 |
| `features/options/CopyButton.tsx`          | CopyButton                                                                                                                                                        |
| `features/options/FontFields.tsx`          | FontFields, FontPreview                                                                                                                                           |
| `features/options/FontSettingsPanel.tsx`   | FontSettingsPanel, Tabs, Tab, TabPanel                                                                                                                            |
| `features/options/FooterButtons.tsx`       | FooterButtons                                                                                                                                                     |
| `features/options/GroupFields.tsx`         | GroupFields                                                                                                                                                       |
| `features/options/InstructionsPanel.tsx`   | InstructionsPanel, ViewButton                                                                                                                                     |
| `features/options/LevelSizeFields.tsx`     | HeaderSizeFields, ItemSizeFields                                                                                                                                  |
| `features/options/MenuPreview.tsx`         | MenuPreview                                                                                                                                                       |
| `features/options/MenuSliderFields.tsx`    | BadgeSizeField, RowSpacingField                                                                                                                                   |
| `features/options/OptionsButton.tsx`       | OptionsButton, Button                                                                                                                                             |
| `features/options/OptionsDialog.tsx`       | OptionsDialog                                                                                                                                                     |
| `features/options/ScopeNote.tsx`           | ScopeNote                                                                                                                                                         |
| `features/options/ShareButton.tsx`         | ShareButton                                                                                                                                                       |
| `features/options/SpeechFields.tsx`        | SpeechRateField, SpeechVoiceField                                                                                                                                 |
| `features/options/UpdateHistoryPanel.tsx`  | UpdateHistoryPanel, Entry                                                                                                                                         |
| `features/options/ViewerDialog.tsx`        | ViewerDialog                                                                                                                                                      |
| `features/outline/LevelLabel.tsx`          | LevelLabel                                                                                                                                                        |
| `features/quiz/Quiz.tsx`                   | Quiz, Option, TryAgainButton                                                                                                                                      |
| `features/refs/RefBack.tsx`                | RefBack                                                                                                                                                           |
| `features/refs/RefText.tsx`                | RefLink                                                                                                                                                           |
| `features/search/SearchPanel.tsx`          | SearchPanel, PageSearch, SearchFilters; from `components/searchBox`: SearchInput, CloseButton, Status, PreviousButton, NextButton, ElsewhereButton, OptionsToggle |
| `features/search/SelectionSearch.tsx`      | SelectionSearch                                                                                                                                                   |
| `features/warnings/Warnings.tsx`           | Warnings, CardWarning, Button                                                                                                                                     |

## Adding one

Wrap the element in `<Tag name="MyPart">` from `src/components/Tag.tsx`. The parent's path is added by itself. Put
`key` on the `Tag`, not on the element inside.
