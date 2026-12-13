import { describe, expect, it } from "vitest";
import { getVoiceService, parseVoiceChoice, voiceMenus } from "../lib/voice-menu";

describe("Bangla voice assistant menus", () => {
  it("keeps buyer and driver menus unchanged with five services", () => {
    for (const menu of [voiceMenus.buyer, voiceMenus.driver]) {
      expect(menu).toHaveLength(5);
      expect(menu.map((service) => service.id)).toEqual([1, 2, 3, 4, 5]);
    }
  });
  it("understands spoken and written Bangla numbers from one to five", () => {
    expect(parseVoiceChoice("বাজার জানতে এক চাপুন")).toBe(1);
    expect(parseVoiceChoice("দুই নম্বর")).toBe(2);
    expect(parseVoiceChoice("৩")).toBe(3);
    expect(parseVoiceChoice("চার")).toBe(4);
    expect(parseVoiceChoice("৫ চাপুন")).toBe(5);
    expect(parseVoiceChoice("ছয়")).toBeNull();
  });
  it("gives farmers only the two model-powered destinations", () => {
    expect(voiceMenus.farmer).toHaveLength(2);
    expect(getVoiceService('farmer', 1)?.destination).toBe('/price-advisor');
    expect(getVoiceService('farmer', 2)?.destination).toBe('/crop-recommendations');
    expect(getVoiceService('farmer', 3)).toBeUndefined();
    expect(getVoiceService("buyer", 3)?.label).toBe("পছন্দের ফসল খুঁজুন");
  });
  it("opens farmer advisors without old demo questions and preserves buyer location questions", () => {
    expect(getVoiceService('farmer', 2)?.needsDistrict).toBeUndefined();
    expect(getVoiceService('buyer', 2)).toMatchObject({ needsDistrict: true, needsId: true });
  });
  it('understands English spoken choices', () => {
    expect(parseVoiceChoice('option one')).toBe(1);
    expect(parseVoiceChoice('two please')).toBe(2);
  });
});
