import { getNavItemsForRole, NAV_ADMIN, NAV_DOCTOR, NAV_PATIENT } from './nav-config';

describe('nav-config', () => {
  describe('getNavItemsForRole', () => {
    it('should return NAV_ADMIN for ADMIN', () => {
      expect(getNavItemsForRole('ADMIN')).toBe(NAV_ADMIN);
    });

    it('should return NAV_DOCTOR for DOCTOR', () => {
      expect(getNavItemsForRole('DOCTOR')).toBe(NAV_DOCTOR);
    });

    it('should return NAV_PATIENT for PATIENT', () => {
      expect(getNavItemsForRole('PATIENT')).toBe(NAV_PATIENT);
    });
  });

  it('NAV_ADMIN should contain exactly one item shown in more', () => {
    expect(NAV_ADMIN.filter((item) => item.showInMore).length).toBe(1);
  });

  it('NAV_DOCTOR should have all items shown in bottom tab', () => {
    expect(NAV_DOCTOR.every((item) => item.showInBottomTab)).toBe(true);
  });

  it('NAV_PATIENT should have all items shown in bottom tab', () => {
    expect(NAV_PATIENT.every((item) => item.showInBottomTab)).toBe(true);
  });
});
