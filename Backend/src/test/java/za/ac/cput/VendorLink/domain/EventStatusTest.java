package za.ac.cput.VendorLink.domain;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class EventStatusTest {

    @Test
    void allowsExistingNonTerminalTransitions() {
        assertThat(EventStatus.DRAFT.canTransitionTo(EventStatus.OPEN)).isTrue();
        assertThat(EventStatus.OPEN.canTransitionTo(EventStatus.DRAFT)).isTrue();
        assertThat(EventStatus.CLOSED.canTransitionTo(EventStatus.COMPLETED)).isTrue();
        assertThat(EventStatus.OPEN.canTransitionTo(EventStatus.OPEN)).isTrue();
    }

    @Test
    void rejectsTerminalAndInvalidCompletionTransitions() {
        assertThatThrownBy(() -> EventStatus.COMPLETED.validateTransitionTo(EventStatus.OPEN))
                .isInstanceOf(IllegalStateException.class)
                .hasMessage("A COMPLETED event cannot be reopened or changed");
        assertThatThrownBy(() -> EventStatus.CANCELLED.validateTransitionTo(EventStatus.DRAFT))
                .isInstanceOf(IllegalStateException.class)
                .hasMessage("A CANCELLED event cannot be reopened or changed");
        assertThatThrownBy(() -> EventStatus.OPEN.validateTransitionTo(EventStatus.COMPLETED))
                .isInstanceOf(IllegalStateException.class)
                .hasMessage("Only closed events can be marked completed");
        assertThatCode(() -> EventStatus.OPEN.validateTransitionTo(EventStatus.OPEN))
                .doesNotThrowAnyException();
    }
}
