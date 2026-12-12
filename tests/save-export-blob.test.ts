// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest";
import { saveExportBlob } from "../src/export/saveExportBlob";

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

it("downloads the same named PDF even when native sharing is available", async () => {
  vi.useFakeTimers();
  const share = vi.fn();
  vi.stubGlobal("navigator", { share, canShare: () => true });
  const revokeObjectURL = vi.fn();
  vi.stubGlobal("URL", { createObjectURL: () => "blob:test", revokeObjectURL });
  const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
  const name = "20261212Z Test Überprüfung.pdf";
  const blob = new Blob(["test"], { type: "application/pdf" });

  await saveExportBlob(blob, name, blob.type, { share: false });
  expect(share).not.toHaveBeenCalled();
  expect(click.mock.instances[0]).toMatchObject({ download: name, href: "blob:test" });
  vi.runAllTimers();
  expect(revokeObjectURL).toHaveBeenCalledWith("blob:test");

  await saveExportBlob(blob, name, blob.type, { share: true });
  expect(share).toHaveBeenCalledWith({ files: [expect.objectContaining({ name, type: blob.type })] });
  expect(click).toHaveBeenCalledTimes(1);
});
