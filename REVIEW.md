# AIKRA review notes

Run `npm run preview` with Node 24.13 or a later 24.x release. Review data is local and temporary. The [README](README.md) contains setup details, dependency versions and a file-by-file guide.

## Silver horizon revision

The hero follows the supplied 1152 × 563 annotation. The centered headline and six navigation links preserve the AIKRA copy and destinations. The badge links to the employee catalogue instead of announcing an unverified beta date. CSS and Canvas render a silver planetary rim and white stars on black. The interface uses black, graphite and silver throughout. The primary actions and selected chart points use a brighter silver to stand out. The dashboard moves once on the first downward scroll and then stays centered.

At 941 CSS pixels and wider, the demo workspace uses translucent panels with an animated SVG reflection behind the data. Moving the pointer shifts the reflection along the rim. The wave is diffused once behind translucent surfaces, avoiding an animated full-panel backdrop blur. Smaller screens use opaque panels for readability. The interactive sculpture now appears in AI Employees. The motion control is beside the demo label.

## Visual review

All 20 pages of AIKRA-UI-UX-Reference.pdf were rendered with Windows.Data.Pdf and inspected visually. The implementation adapts AIKRA-source.zip to the existing Node and Vercel application. The accompanying screenshot gallery contains browser captures of the redesigned website in the same order as the PDF. Timings are original.

| Pages | Implementation and decisions |
| --- | --- |
| 1–2 | Floating navigation, illuminated controls, atmospheric sunrise and a simulated analytics workspace. A second hero action goes directly to the role catalogue. |
| 3–5 | Editorial introduction, rotating optical sphere and illustrated bento panels. Two additional panels cover productivity and decision support. |
| 6–8 | Sticky capability navigation, team selection, instructions, role boundaries and a data-source diagram. The nine role profiles follow these panels. |
| 9–12 | Seven switchable interfaces, a step-through workflow and four industry examples. The sales review replaces the reference payment transfer because the product has no payment functionality. |
| 13–15 | Guided setup simulation, role selection and trigger configuration. The request action carries the selected role and task into a real consultation form. The sign-in illustration collects no credentials. |
| 16–17 | Layered security artwork, quote-based pricing scopes and an accessible carousel. The carousel uses fictional work examples until verified customer quotes are available. |
| 18–20 | Expandable FAQ, six interactive connection cards and an oversized illuminated wordmark. Available website functions and potential client integrations are labeled separately. |

## Checks performed

- Headless Chrome 158 used the DevTools Protocol to test 320, 390, 540, 768, 941, 1024, 1280, 1366, 1440 and 1920 CSS pixels. The previous revision on Edge 159 covered 390, 768, 1366, 1440 and 1920 pixels. The requested five sizes have viewport and full-page JPEGs.
- Local checks covered responsive navigation, anchors, keyboard tab selection, Escape dismissal, reduced motion, pause and resume, dashboard metrics and periods, integration choices, role changes, simulated execution, sample navigation, FAQ toggling and form submission using synthetic data. No horizontal page overflow, runtime exceptions, console errors or failed assets were observed in these journeys.
- Software rendering struggled with drawing all 204 fins continuously. The lightweight mode keeps pointer feedback and role changes while using a composited spin. In short local 1440 px headless Chrome samples with software rendering, the hero improved from 24 to roughly 60 FPS and the dashboard from 8 to 60 FPS. These are local measurements, not guarantees on other hardware.
- Fourteen local tests passed. They include the request proxy with mocked upstream service, encrypted storage, admin authentication and session controls. The production-only test was skipped. The build and local security checks passed. The static export includes seven public pages and the sculpture module.
- Firefox failed to launch its tab process in this environment. Safari, physical devices, screen readers and a full accessibility audit remain unverified. The public Vercel URL was unavailable to the inspection tool. Local testing did not submit customer data or log into production.

## Release dependency

Commit 577a962 preserves changes that already existed in the working directory, including the optional request note and date. The original checkout remains separate. Railway needs the updated request handler to accept a blank date and task notes. The Vercel proxy also supports the legacy dated request without a note. Verify backups, the production privacy contact and the end-to-end request flow in an authorized environment.
