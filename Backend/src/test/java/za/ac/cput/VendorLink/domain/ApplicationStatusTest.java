package za.ac.cput.VendorLink.domain;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class ApplicationStatusTest {

    @Test
    void exposesOrganizerTransitionsAndVendorWithdrawalByState() {
        assertThat(ApplicationStatus.PENDING.organizerMayMoveTo(ApplicationStatus.APPROVED)).isTrue();
        assertThat(ApplicationStatus.PENDING.organizerMayMoveTo(ApplicationStatus.REJECTED)).isTrue();
        assertThat(ApplicationStatus.APPROVED.organizerMayMoveTo(ApplicationStatus.REJECTED)).isTrue();
        assertThat(ApplicationStatus.REJECTED.organizerMayMoveTo(ApplicationStatus.APPROVED)).isTrue();
        assertThat(ApplicationStatus.CANCELLED.organizerMayMoveTo(ApplicationStatus.APPROVED)).isFalse();

        assertThat(ApplicationStatus.PENDING.vendorMayWithdraw()).isTrue();
        assertThat(ApplicationStatus.APPROVED.vendorMayWithdraw()).isTrue();
        assertThat(ApplicationStatus.REJECTED.vendorMayWithdraw()).isFalse();
        assertThat(ApplicationStatus.CANCELLED.vendorMayWithdraw()).isFalse();
    }
}
