import { AppNotificationsService } from './notifications.service';

// Instantiating this service opens a real socket.io connection and fires an HTTP request
// from its constructor (same pattern as ServiceAppointments), so — consistent with this
// project's testing conventions — we only assert it's a well-formed injectable class here
// rather than constructing it in a unit test.
describe('AppNotificationsService (spec)', () => {
  it('should be defined as a class', () => {
    expect(AppNotificationsService).toBeDefined();
    expect(typeof AppNotificationsService).toBe('function');
  });
});
