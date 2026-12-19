# Coach planner improvement plan

Date: 18 December 2026. Status: packages 1 and 4 and the navigation of package 2 are built in the design. The rest is proposed.

This plan lists the changes to the coach planner design in `design/coachplanner`. The changes come from three sources:

- A heuristic evaluation of the five screens against Nielsen's 10 heuristics, the Laws of UX, and WCAG 2.1. The finding numbers (F1 to F9) in this plan refer to that evaluation.
- A comparison with the RepWerx admin app. The local clone is in `examples/repwerx-clone` and is not in git.
- Material Design 3 (M3), used as a rulebook for layout and for the choice of components. The M3 site could not be read by the tools on 18 December. The M3 numbers in this plan come from memory. Check them on m3.material.io before you build.

## What the plan assumes

The owner decided these points on 18 December 2026:

- English is the primary language of the UI.
- The word is "workout", not "WOD". The screen **Eigen WODs** becomes **Workouts**.
- **Week** becomes **Schedule**.
- A rotation has a start week. The coach can prepare a next rotation that starts later.
- The design takes the Material 3 look: navigation rail, cards, pill buttons, chips, and Roboto. The design uses no purple. The default scheme is blue. Later the coach sets the scheme colour himself (package 11).

This plan proposes these points. The owner has not confirmed them:

- Year becomes a view inside Schedule. Movements moves into Setup.
- "Trainingsblok" becomes "Cycle".
- Class types stay one list. The plan does not add the RepWerx concept "Tracks".
- The recipe letters and the recipe table leave the screen. Balance stays.

The plan leaves out these things on purpose: a draft version and a published version of Setup, scaling tables per level, members, booking, and a translation layer. The design has one language.

## Terms

Use one English word per concept, on every screen. Text that the coach typed stays as typed. That rule covers class names such as "Ouder & kind".

| Dutch now | English | Note |
|---|---|---|
| Week | Schedule, week view | Menu item **Schedule** |
| Jaar | Year view | A switch inside Schedule |
| Opzet | Setup | |
| Eigen WODs | Workouts | Subtitle "Your saved workouts" |
| WOD | Workout | Everything that one class holds on one day |
| eigen WOD (label) | saved workout | |
| Bewegingen | Movements | Inside Setup |
| Les, lestype | Class | The owner dropped "class type" on 18 December 2026. The Setup part is **Classes**. |
| Deel | Part | |
| Categorie, tijd | Category, time | |
| Weekritme | Rotation | Say "week 5 of the rotation". Never say "template" |
| Les 1, les 2 en verder | Class 1, fixed classes | Proposed |
| Trainingsblok | Cycle | "With cycle", "cycle week", "Skip week" |
| Telt mee | Follows the rules | Table header "Follows rules". The owner chose this on 18 December 2026: the switch says whether a class follows the rules. |
| Moment | Event | Proposed |
| Dicht | Closed | |
| Regels | Rules | On or off (a switch per rule, since 18 December 2026) |
| Balans | Balance | |
| Aandachtspunt | Notice | Proposed |
| Voorstel | Suggestion | The sparkle icon stays the main mark |
| Vast, zet vast, overnemen | Confirmed, Confirm | Proposed. One verb for both Dutch verbs |
| Verwerp | Discard | |
| Ongedaan maken | Undo | |
| Bewaar reservekopie | Back up | |
| Opgeslagen op dit apparaat | Saved on this device | |

Dates use the form "Mon 11" and "11–17 May 2026". Weeks start on Monday and keep their ISO week number.

## Work packages

Build the packages in this order. Package 1 touches every label, so later packages build on English text.

### 1. English terms

- **Change:** Replace every UI string in the generator scripts with the English term from the table. Update the strings that `check.js` and `wcheck.js` look for.
- **Why:** Owner decision. The CrossFit terms in the design are English already.
- **Done when:** `node build.js`, `node check.js`, and `node wcheck.js` pass. A new assert in `wcheck.js` fails when the rendered text of a screen contains a word from the Dutch column.
- **Size:** Large.
- **Built:** 18 December 2026. The subtitle "Your saved workouts" is not built.

### 2. Navigation and status

- **Change:** The navigation rail holds two items: **Schedule** and **Setup**. Schedule has a switch **Week** or **Year**. Setup lists Classes, Cycles, Rotation, Events, Rules, Workouts, and Movements. The order follows the work: make the classes and the cycles first, then put them together in the rotation. The owner moved Workouts under Setup on 18 December 2026.
- **Change:** The week view shows a line under the title: the cycle and its week, and the week of the rotation. The notices sit behind a bell at the right of the first line, with the number on it.
- **Change:** The top bar shows the save status as text, for example "Saved on this device. Backup 3 days ago". Setup gets **Back up** and **Restore**. A snackbar confirms each one. (F1)
- **Change:** Every screen has one filled button, top right, for its main action. All other buttons are outlined or text. (F5)
- **Why:** F1 is Nielsen 1 and 9. The coach's whole year is in one browser, and the only sign of that is behind the ⋯ menu. F5 is Nielsen 4 and Fitts's Law. Today the "new" button is filled on four screens, outlined on one, and below a table of 20 rows on another.
- **Done when:** Each screen has exactly one filled button. The save status is visible without a click. A backup file can be restored in the design.
- **Size:** Medium.
- **Built:** 18 December 2026, the two navigation changes above. The save status, Back up and Restore, and the one filled button per screen are not built. Later the same day the header of the week view and the year view became one row: the tabs **Week** and **Year** left of the title, one status next to the title, and on the right the switch **Planned** or **Published** and **Publish** as the one filled button. The other screens do not have their one filled button yet. The right side of that header is the same block in both views (`rechts` in `build.js`): **Publish**, the switch, and the export. **Publish** stands first, so the switch and the icon keep their place when the button changes or goes. The menu with three dots is gone from both views, by owner decision. With it went **Discard all suggestions**, **Confirm all suggestions** in the year, the copy of a whole week from the header, and **Copy from 2025**. A class still copies from its own menu, and the export window still confirms the suggestions of a week. The year view got a line under the title as well, so its content starts at the same height as in the week: the number of cycles in the year, the rotation of 12 weeks, and **Notices** when a cycle runs past the end of the year. The notice was a loose line before. Now it opens from the chip, as in the week. By owner decision the cycle and the rotation are plain text in both views, no longer links to Setup. Later the same day the notices moved into the right block of both views, by owner request: a bell icon with the number of notices on it, between the switch **Planned** or **Published** and the export. A click opens the list. With no notices the bell stays, without a number, so nothing in the header moves. The switch stands between **Publish** and the bell, so a coach does not hit the wrong button. The bell collects the notices of every week from the current week to the end of the year, grouped per week, by owner decision. A notice of the open week keeps its own fix. A notice of another week has **Open week N**, and **Ignore** works for every week in the week view. The number on the bell is the total, shown as "9+" from ten on. The year view does not hold the state of the weeks, so it shows the notices of the sample weeks, computed when the design is built, with **Open week N** only. The open week is shared through the session storage, so **Open week N** and a click on a week row in the year open that week.
- **Built:** 18 December 2026, one export window for both views (`exportDlg` in `build.js`, `export-logic.js`). The coach picks **Image**, **CSV**, or **Excel**. The switch **All classes** or **Class 1** and the text export are gone. The CSV file holds one row per class in the week view and one row per day in the year view. The Excel file gets one sheet per week. The design shows the first sheet and the names of the sheets, and does not write the Excel file, because an xlsx file is a zip and the design has no library. The CSV file uses a comma, so an Excel with Dutch settings opens it in one column.

### 3. Schedule, week view

- **Change:** The two icon buttons under an empty class become text buttons with an icon and a word: **Suggest** and **Pick a workout**. Every icon button has a tooltip. (F4)
- **Change:** The yellow dot on a day becomes a badge with the number of notices. The dotted line under an unknown word gets a tooltip that says what it means. (F4)
- **Change:** A line above the week shows where the coach is, for example "Pull-up cycle, week 3 of 6" and "Rotation week 5 of 12".
- **Change:** The empty field shows an example, for example "5 rounds for time, 20 lunges, 250 m run".
- **Change:** The class-type menu starts with the types that this week of the rotation uses, then a divider, then the rest. The part menu groups its eight actions with dividers: edit, move, copy. (F7)
- **Why:** F4 is Nielsen 6. F7 is Hick's Law. The context line and the example come from the RepWerx comparison.
- **Done when:** No control in the week view shows an icon without a visible word or a tooltip. The class-type menu shows at most five types above the divider.
- **Size:** Medium.
- **Built:** 18 December 2026, on the head coach's request, relayed by the owner. While the coach types in a part, a panel on the right lists the movements of the week, grouped as on the Movements screen. A movement is yellow up to the maximum in Rules and red above it, by owner decision: red starts where the notice starts. The week reads the number the coach sets in Rules, so 3, 4, or 5 move both the colour and the notice. The design shares that number between the screens through the session storage. Later the same day each rule got one switch, on or off, in place of Off, Signal, and Also in suggestions, by owner decision. A rule that is on gives a notice and steers the suggestions. A rule that is off does neither, and the panel then shows no red. The week follows the switch for the three rules it checks. Rules then lost two rules, by owner decision: "No two days in a row with the same heavy movement", which was never built, and "A category stays away from a weekday no longer than 8 weeks", which came from my reading of the schedules and not from the head coach. The balance in Rotation no longer marks weeks away in orange. "A cycle only lands next to a workout of at most 15 minutes" moved from Rules to the top of Cycles, with the same switch and number, because it decides where a cycle lands and checks nothing. Then "No two days without a cycle next to each other" went too, by owner decision: it came from my reading of the schedules, and the name did not say what it meant. With it went its signal in the Rotation grid and **Another order**, which only steered on rules about days. Three rules are left. The panel shows the count next to the name, so the colour is not the only sign. A movement counts once per day, and a cycle part does not count, as in the rule. The coach can still type any movement. The colour only tells him what the week already holds. A movement switched off on the Movements screen is not listed. The panel replaces the details panel of a day, which the owner let go. The recognition questions stay at the part itself.
- **Built:** 18 December 2026, by owner request, after feedback that the colours in the week were too faint. The head of every class card carries a tint of its class colour over the whole width of the card, with dark text in the light theme and light text in the dark theme. The small square before the name is gone. The first card of a day has the colour of that day's square in the year view, as in the head coach's own sheets. The day labels stay neutral, because a day holds several classes. Later the same day the tint went from 32 to 50 percent in the light theme, by owner request. At 50 percent dark text still has 4.5:1 or more on every class colour, measured. The dark theme stays at 32 percent, because a stronger tint there lowers the contrast of the light text below 4.5:1 for green, cyan, and pink.
- **Built:** 18 December 2026, by owner request. A workout field has a formatting bar under the text, inside the same border: **Bold**, **Italic**, **Strikethrough**, **Bulleted list**, and **Numbered list**. On an empty field **New suggestion** and **Pick a workout** follow in the same bar. The text stays plain text with marks that WhatsApp and Markdown both read: `**bold**`, `_italic_`, `~~struck~~`, `- ` and `1. ` at the start of a line. The week shows the text without the marks and a line with `- ` with a dot. Ctrl+B and Ctrl+I work. The Workouts screen has the same bar. Marks do not nest.
- **Built:** 18 December 2026, by owner request. Movements are grouped in CrossFit's three modalities instead of the head coach's class categories: **Weightlifting** (an external load), **Gymnastics** (the body alone), and **Monostructural** (cyclical work such as run, row, ski, bike, and rope). The class categories LBS, UBS, OLY, and GYM stay for classes. The column **Classes** is gone from the Movements screen, with its checkboxes in the edit panel, by owner decision: nothing in the week, the suggestions, or the rules used it. The same day the Movements screen became a word list, by owner decision. A movement has a name, a category, and the other ways the coach writes it. **On**, **Equipment**, **Similar to**, and **Substitute** are gone, and with them the notice "… is off". A pencil on each row opens one window to edit the movement, as on the Classes screen, and a cross deletes it with an undo. **New movement** opens a window with the same three fields and **Add**. The screen opens on **All**, and each category is sorted from A to Z.
- **Built:** 18 December 2026, by owner request. The Workouts screen is simpler. A workout has a name, a text, and free tags. Tags used before are offered, so "Hero" and "hero" stay one tag. The list has a search field and a row of tag chips with counts to filter. A workout can come back every year on a fixed day and month, without a year, for example a birthday workout. A day that moves, such as Ascension Day, stays an event in Setup. **Edit** opens the name, the tags, the yearly date, and the text with the formatting bar, and **Done** closes it with one undo for the whole session. **New workout** works and starts with the tag of the open filter. **Place on a date**, Kind, Scheduled, Duplicate, and Make a 50+ version are gone. The same day the screen got the layout of Cycles, by owner decision, after the remark that the grey side panel stopped halfway down the screen. Setup screens now share one header: the title and a count on the left, the search field and the filled button on the right. The filters stand under it, as chips for open tags and as a segmented button for a fixed set. Workouts is list-detail, as Material 3 calls it: the list on the page background and the chosen workout in a rounded card. Movements stays a table in a rounded card, because its rows are short records. Classes, Cycles, Rotation, Events, and Rules followed the same day, by owner decision. Every list shows a count beside its title (20 classes, 5 cycles, 8 events), and every **New** button is filled and stands on the right of the header; **New category** stays outlined below its own table, so a screen has one filled button. Rotation shows the running cycle as plain text, as the week does. Rules reads "They signal, they never block". Events got a pencil and a cross per row with an edit window, and **New event** works. A workout that comes back on a fixed day is set only in Workouts; Events shows it in grey as "From Workouts" with a link, so the whole year stays in one list while each fact lives in one place. The sample workouts are in `workouts-data.js`, shared by both screens.
- **Built:** 19 December 2026, by owner decision, with the head coach in mind: things that come back every year are easily forgotten. Events holds only what comes back every year: a date or a holiday, and what holds that day: **Closed**, **Workout**, or **Note**. A holiday that moves, such as Ascension Day or Whit Monday, gets its date from the year, so every year works without a change. The list shows the date in this year and sorts on it. One-off events, such as a holiday schedule for weeks 30 to 33, are out until the plan for several years is designed (package 13). Two weeks before an event or a workout with a fixed day, a reminder shows in the bell under **Coming up**, with **Open week N** and **Ignore**. The events are in `events-data.js`, shared by Setup and the week.
- **Built:** 19 December 2026, by owner request. The bell is the last icon top right on every screen of Schedule and Setup, on the same spot. In Schedule it moved behind the export. Setup shows the same notices and reminders as the year, with **Open week N**. On Movements the category filter moved under the header, as the tags on Workouts. The tag chips take one line: All and the six most used tags. The rest is behind **More tags**, a menu with every tag and its count. A tag picked there joins the line as the selected chip. The search field finds a name or a tag. While editing, **Used before** offers the most used tags, and while typing the tags that start with the text. A new workout that has no name yet disappears when the coach picks another one. A workout with a name stays, also when the coach forgets **Done**. The list is sorted from A to Z by name, as Movements is.

### 4. Material 3 look

The example is the canvas "Week screen in Material 3 look" (https://claude.ai/artifact/PjGSWTFMbbP6Vv61fU9KyZ). The canvas shows a blue scheme and a neutral scheme, each in dark and in light. The owner chose the blue scheme.

- **Change:** Replace the colour tokens with M3 colour roles: primary, secondary container, surface, surface container, on-surface, on-surface-variant, and outline. Use the blue scheme. Use no purple. Write every colour as a role token and never as a fixed value in a component, so that package 11 changes the scheme in one place.
- **Change:** Suggestions from WODsmith use one fixed blue container in both schemes. The sparkle icon stays. The class-type colours and the amber of a notice stay as fixed colours outside the scheme.
- **Change:** Use Roboto and the M3 type scale. Use 14px for what the coach reads, writes, and clicks, 12px for captions, and 22px for the screen title. Remove 13px. (F8)
- **Change:** Use the M3 shapes and components: navigation rail, cards with a 12px radius, pill buttons 40px high, chips 32px high, a segmented button for one choice, filter chips for several choices, and outlined text fields.
- **Change:** Give text fields a border with a contrast of at least 3 to 1 against the surface, in both themes. Today the contrast is 1.5 to 1. (F8)
- **Why:** Owner decision. F8 is WCAG 1.4.11.
- **Known cost:** In the example the same week is about 865px high. Today the week is about 800px high. Three lines that fit on one line today wrap in the example. Keep the padding inside a class card at 4px to 8px to limit the cost.
- **Done when:** No screen uses a colour outside the scheme, except the fixed colours named above. A script that reads the colour tokens reports at least 3 to 1 for field borders and at least 4.5 to 1 for all text, in both themes.
- **Size:** Large. Do this package together with package 1, because both touch every screen.
- **Built:** 18 December 2026. `wcheck.js` holds the script and prints "material look checks passed". The rail keeps the five destinations until package 2. The amber of a notice is `#A04A08` in the light theme, because `#B45309` has a contrast of 4.3 to 1 on a card. The export image keeps its own light colours. Later the same day, by owner decision, the selected part of a segmented button lost its check. The fill of the selected part has a contrast of 1.23 to 1 against the page in the light theme, so the selected part got a ring of 2px in `--pr`. `wcheck.js` asserts a contrast of at least 3 to 1 for that ring against the fill, in both themes.

### 5. Rotation screen

- **Change:** A switch at the top lists the rotations: the one that runs now, each next one, and **New rotation**. A rotation has a start week and a number of weeks. A rotation repeats until the next rotation starts. A new rotation starts as a copy of the one that runs.
- **Change:** The schedule takes the rotation with the latest start week that is not after the date. The rule "changes count from next week" stays for edits inside a rotation.
- **Change:** The grid is the main content. Balance sits beside the grid as a supporting pane, about one third of the width. Fixed classes are collapsed below the grid. The recipe letters and the recipe table are removed. (F2)
- **Change:** "Category or Time" is a segmented button, because the coach picks one. "Member trains on" is a row of filter chips with a check mark, because the coach picks several. (F9)
- **Change:** Each block has one line of supporting text. Longer help moves behind an info button. (F2)
- **Why:** F2 is Nielsen 8 and Hick's Law. The screen is 1600px high and stacks four blocks. F9 is Nielsen 4. The start week lets the coach prepare next year while this year runs.
- **Done when:** The screen fits in 1040px of height at a width of 1440px. A rotation that starts in week 1 of 2027 changes no class in 2026. The year view shows the next rotation from its start week.
- **Size:** Large.

### 6. Classes and cycles in Setup

- **Built:** 18 December 2026, by owner decision. A class has no cycle switch. A cycle lands in a class when the workout is short enough. The rule "A cycle fits next to a workout of at most 15 minutes" in Rules holds the limit. A cycle skips INT. The table of classes has no column Cycle and no column "In the rotation". Rotation marks each day where a cycle lands and names the running cycle. The week view has no switch "All classes or Class 1". Not built: a notice in the week when the coach puts a cycle next to a longer workout.
- **Built:** 18 December 2026, by owner decision after a usability test of Cycles. A cycle has one row per week, with a scheme and a load. The coach adds a week with **Week** and deletes a week that has not started. A cycle has no switch for test and retest. The coach writes "Test" or "Retest" in the load of that week, and the year view marks that week. Each row shows the days of the cycle in that week. The list of cycles says per cycle whether it is done, runs now, or is upcoming. A cycle has no categories. The field **Classes a week** holds 1, 2, 3, or every class with room, because the coach's own schedules show one, two, or three cycle classes a week, depending on the cycle. The planner takes the first classes with room in the week, never INT, and the exercises take turns over them. The coach drags the part in the week to give it another class. Not built: the Cycles screen does not yet read a part that the coach dragged in the week. The sample holds one such choice as fixed data (week 20, Friday).
- **Decided:** 18 December 2026, by owner decision. Only one cycle runs at a time. The design already holds this in three places. **Starts in** offers only a free week or the first week of another cycle. A cycle that starts in the first week of another cycle pushes that cycle and the cycles after it along. A skipped week or a closed day also pushes the later cycles along. Open with the head coach: whether he runs two cycles at once. The week of 16 November shows the pull-up cycle next to a separate back squat 4x8-12.

- **Change:** The class types table shows four columns: class type, category, time, and where the type is used. The switches "With cycle" and "Counts in balance" move into the edit window. This change needs the owner's approval, because the table was approved on 17 December.
- **Change:** Each cycle shows a strip of its weeks: test, weeks, retest. The strip marks the current week. **New cycle** opens a side sheet with three fields: name, number of weeks, start week.
- **Why:** F2. The strip and the side sheet come from the RepWerx comparison.
- **Done when:** The class types table fits in the width without wrapped descriptions. A new cycle takes three fields.
- **Size:** Medium.

### 7. Year view

- **Change:** The legend is always visible as a row of chips: Confirmed, Suggestion, Empty from rotation, Event, Closed. A chip also filters the grid. A tap on a square shows the same details as a hover. (F6)
- **Why:** WCAG 1.4.1 and Nielsen 6. The 371 squares differ in colour and fill only, and the legend is behind an info button.
- **Done when:** The meaning of every square state is readable without a click and without a hover.
- **Size:** Small.
- **Removed:** 18 December 2026, by owner decision. **Fill empty weeks** is gone from the year view and **Fill empty classes** is gone from the week view. The coach asks for a suggestion per class with **New suggestion**.
- **Removed:** 18 December 2026, by owner decision. The legend behind the info button is gone from the year view, and the week view has none. The owner does not know yet whether and how the legend should grow. Until then only the hover on a week names what each square means, so the change above still stands.
- **Removed:** 18 December 2026, by owner decision. A week row in the year view has no menu. A click on the row opens the week. The coach skips a cycle week in the week, with **Skip week** on the cycle part, and the year view draws the result. With the menu went **Count as cycle week anyway** for a closed day on a cycle class. The week view has no replacement for it yet.
- **Built:** 18 December 2026, by owner decision. The cycle column shows short labels: the cycle name in its first week, **test** or **retest** where the coach wrote one, and **skipped** in a skipped week. Why a week was skipped and how many weeks later a cycle ends are in the hover on the week. All labels fit at 1440 px.

### 8. Narrow screens

- **Change:** Below 600px the week view shows one day per screen, with the days as tabs. Tables in Setup become lists. The supporting pane moves below the main content. (F3)
- **Why:** WCAG 1.4.10. The week grid has a fixed minimum width of 988px. `AGENTS.md` calls WODsmith mobile-first.
- **Done when:** Every screen works at a width of 390px without horizontal scroll.
- **Size:** Large.

- **Built:** 18 December 2026, after measuring at 1440, 1024, 768, and 390 pixels. The week had a fixed minimum width of 1068 pixels for the page and 988 for its main column, so below about 1100 pixels Publish, the bell, and the export fell off the right side. Both are gone, and the day columns need at least 840 pixels. The week now fits at 1024. Below that, the header wraps and only the days scroll sideways. On a phone the Movements filter scrolls within itself and the table text wraps. The button for a new spelling is a plus icon, so **Add** in the New movement window means the movement. Year, Setup, and Workouts already fitted at every width.

### 9. Edge cases

- **Change:** A first start for a coach with no setup: three steps (class types, rotation, first cycle) with a starter set that the coach can change.
- **Change:** Error messages for a save that fails, a backup that fails, and a restore file that the design cannot read. Each message says what happened and what the coach can do.
- **Change:** A week that changed after its last export shows a mark next to the export button.
- **Change:** A dialog asks for confirmation when the coach deletes a cycle and later cycles would move. All other deletes keep the undo snackbar.
- **Done when:** Each of the four cases has a state in the design and an assert in `wcheck.js`.
- **Size:** Medium.

### 10. Later: read format and duration from the text

- **Change:** Recognise the format and the duration in the workout text, for example "3 × 8 min amrap", "5 RFT", or "15 min cap". The week check then gives a notice when the duration does not fit the time of the class type.
- **Change:** One optional coach note per class that the export leaves out.
- **Why:** RepWerx asks the coach to click a format and tick a time cap. The design can read the same facts from free text, which keeps the rule that free text wins.
- **Before you build:** Count how often the 48 example schedules state a duration. Ask the coach whether he wants a note.

### 11. Later: the coach sets the scheme colour

- **Change:** Setup gets one field, **Colour**. The coach picks one colour and the design derives every role of the scheme from the hue of that colour, in dark and in light. Blue stays the default.
- **Change:** The design takes the hue and not the exact colour. The brand green of the first coach (`#49b113`, from his website) has a contrast of 2.8 to 1 against white, so white text on that green fails WCAG 1.4.3. A role with a fixed lightness keeps the contrast for every hue.
- **Change:** The fixed colours stay outside the scheme: the class-type colours, the amber of a notice, and the blue container of a suggestion from WODsmith.
- **Why:** Owner decision of 18 December. A coach recognises his own gym in the planner.
- **Risk:** A green scheme sits next to the green class-type colour. A selected chip and a class-type dot can then look the same. Check this case with the green above before you build the field.
- **Before you build:** The chosen colour must be saved, so this package waits for the approval in open question 3.
- **Done when:** The contrast script of package 4 passes for blue, for the green above, and for one red and one yellow hue, in both themes.
- **Size:** Small, when package 4 used role tokens everywhere.

### 12. Publish a week for the coaches

- **Built:** 18 December 2026, by owner decision, as a first version that shows only the difference between planned and published. The head coach plans and publishes. The coaches see the published week. Members see nothing. A week is "Not published", "Published for the coaches", or "Changes not published". **Publish** stores the week as it stands, without suggestions and without empty classes. It does not check or warn about an empty day. **Publish all weeks** in the year view does the same for every week at once. Week and Year show one publish block on the same place: the status next to the title, and on the right the switch and the button. `pubStatus` and `pubBlok` in `build.js` hold it for both. In the year, **Published** shows a week that is not published as empty, and a published week without its suggestions and empty classes. The switch **Planned** or **Published** shows the working week or the week the coaches see. The year view marked a published week with a check. By owner decision the check is gone: the count in the header and the switch **Published** already say which weeks are published.
- **Not built:** A separate screen and a way in for the coaches. Rights per role. Taking a published week back, other than with Undo right after. A status for the year plan in Setup (draft, then applied from a week). The sample counts every week before the current week as published. Week and Year share the published weeks and the version on screen through the session storage of the browser tab. Nothing else is shared between the screens. The year view does not know that a published week has changes that are not published.
- **Needs approval before it goes into the app:** Storage and sign-in. `AGENTS.md` keeps accounts and persistence out of the MVP.

### 13. Later: weeks that carry their year

- **Change:** A week is a year plus a week number, with one function from week to date. The year view gets a year switch. One week picker replaces the lists in the copy window, in **Starts in** of a cycle, in the start of the rotation, and in events. The year plan (cycles, rotation, events, skipped weeks) belongs to one year. Classes, rules, workouts, and movements do not.
- **Why:** The design holds 2026 in 13 places and 53 weeks in 8 places. 2027 to 2031 have 52 weeks. A published week needs a fixed address.
- **Done when:** The coach picks a week of 2027 in every place where the coach picks a week now.

## Open questions

1. What does the coach want to change for next year: only the rotation, or also class types and rules? The answer decides whether package 5 is enough.
2. Does the coach plan on a phone? The answer decides how early package 8 comes.
3. `AGENTS.md` asks for explicit approval before the app gets persistence. Backup and restore in package 2 are part of the design only until the owner approves them for the app. The saved scheme colour of package 11 needs the same approval.
4. Are the proposed terms right: "Confirmed", "Event", "Notice", "Class 1", and "fixed classes"?
