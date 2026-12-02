import { writeFile } from "node:fs/promises";
import type { Page, TestInfo } from "@playwright/test";

type Bounds = { x: number; y: number; width: number; height: number };

type ViewportObservation = {
  at: string;
  requestedViewport: { width: number; height: number };
  box: Bounds | null;
  predicates: {
    hasBox: boolean;
    left: boolean;
    right: boolean;
    top: boolean;
    bottom: boolean;
  };
};

const describeError = (error: unknown) =>
  error instanceof Error
    ? { name: error.name, message: error.message, stack: error.stack }
    : String(error);

/** Observes existing poll results; it never changes the editor or retries an assertion. */
export class FloatingToolbarDiagnostics {
  private readonly observations: ViewportObservation[] = [];

  record(width: number, box: Bounds | null): void {
    this.observations.push({
      at: new Date().toISOString(),
      requestedViewport: { width, height: 780 },
      box,
      predicates: {
        hasBox: box !== null,
        left: box !== null && box.x >= 7,
        right: box !== null && box.x + box.width <= width - 7,
        top: box !== null && box.y >= 7,
        bottom: box !== null && box.y + box.height <= 773,
      },
    });
    if (this.observations.length > 32) this.observations.shift();
  }

  async attachFailure(page: Page, testInfo: TestInfo, assertionError: unknown): Promise<void> {
    const captureErrors: { stage: string; error: ReturnType<typeof describeError> }[] = [];
    let snapshot: unknown = null;
    let snapshotTimer: ReturnType<typeof setTimeout> | undefined;
    try {
      const readSnapshot = page.evaluate(() => {
        const describeElement = (element: Element | null) =>
          element && {
            tag: element.tagName,
            id: element.id,
            className: element.getAttribute("class"),
          };
        const selection = window.getSelection();
        const range = selection?.rangeCount ? selection.getRangeAt(0) : null;
        const menus = Array.from(document.querySelectorAll("[data-gotipe-bubble-menu]"));
        const visual = window.visualViewport;
        return {
          at: new Date().toISOString(),
          performanceNow: performance.now(),
          viewport: { width: innerWidth, height: innerHeight, scrollX, scrollY, devicePixelRatio },
          visualViewport: visual && {
            width: visual.width,
            height: visual.height,
            scale: visual.scale,
            offsetLeft: visual.offsetLeft,
            offsetTop: visual.offsetTop,
            pageLeft: visual.pageLeft,
            pageTop: visual.pageTop,
          },
          activeElement: describeElement(document.activeElement),
          selection: selection && {
            rangeCount: selection.rangeCount,
            isCollapsed: selection.isCollapsed,
            anchorNode: selection.anchorNode?.nodeName,
            anchorOffset: selection.anchorOffset,
            focusNode: selection.focusNode?.nodeName,
            focusOffset: selection.focusOffset,
            rect: range?.getBoundingClientRect().toJSON(),
            clientRects:
              range &&
              Array.from(range.getClientRects())
                .slice(0, 16)
                .map((rect) => rect.toJSON()),
          },
          menuCount: menus.length,
          menus: menus.slice(0, 4).map((menu) => {
            const style = getComputedStyle(menu);
            return {
              isConnected: menu.isConnected,
              rect: menu.getBoundingClientRect().toJSON(),
              inlineStyle: menu.getAttribute("style"),
              computed: {
                display: style.display,
                visibility: style.visibility,
                opacity: style.opacity,
                position: style.position,
                left: style.left,
                top: style.top,
                transform: style.transform,
                width: style.width,
                height: style.height,
                maxWidth: style.maxWidth,
                maxHeight: style.maxHeight,
              },
              parent: describeElement(menu.parentElement),
              parentRect: menu.parentElement?.getBoundingClientRect().toJSON(),
            };
          }),
        };
      });
      snapshot = await Promise.race([
        readSnapshot,
        new Promise<never>((_, reject) => {
          snapshotTimer = setTimeout(
            () => reject(new Error("DOM snapshot exceeded 2000ms")),
            2_000,
          );
        }),
      ]);
    } catch (error) {
      captureErrors.push({ stage: "DOM snapshot", error: describeError(error) });
    } finally {
      clearTimeout(snapshotTimer);
    }
    const report = {
      title: testInfo.title,
      project: testInfo.project.name,
      retry: testInfo.retry,
      repeatEachIndex: testInfo.repeatEachIndex,
      assertionError: describeError(assertionError),
      samplesAreOriginalPollReads: true,
      snapshotTakenAfterAssertionFailure: true,
      configuredViewport: page.viewportSize(),
      observations: this.observations,
      snapshot,
      captureErrors,
    };
    // Keep evidence in the job log even if the browser or artifact attachment fails.
    console.error("[floating-toolbar-diagnostics]", JSON.stringify(report));
    try {
      const path = testInfo.outputPath("floating-toolbar-viewport-failure.json");
      await writeFile(path, JSON.stringify(report, null, 2));
      await testInfo.attach("floating-toolbar-viewport-failure", {
        path,
        contentType: "application/json",
      });
    } catch (error) {
      console.error("[floating-toolbar-diagnostics] JSON attachment failed", describeError(error));
    }
    try {
      const path = testInfo.outputPath("floating-toolbar-viewport-failure.png");
      await page.screenshot({ path, timeout: 2_000 });
      await testInfo.attach("floating-toolbar-viewport-screenshot", {
        path,
        contentType: "image/png",
      });
    } catch (error) {
      console.error(
        "[floating-toolbar-diagnostics] Screenshot attachment failed",
        describeError(error),
      );
    }
  }
}
