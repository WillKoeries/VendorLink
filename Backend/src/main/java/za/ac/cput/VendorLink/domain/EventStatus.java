package za.ac.cput.VendorLink.domain;

public enum EventStatus {
    DRAFT {
        @Override
        public boolean canTransitionTo(EventStatus next) {
            return next != null && next != COMPLETED;
        }
    },
    OPEN {
        @Override
        public boolean canTransitionTo(EventStatus next) {
            return next != null && next != COMPLETED;
        }
    },
    CLOSED {
        @Override
        public boolean canTransitionTo(EventStatus next) {
            return next != null;
        }
    },
    COMPLETED {
        @Override
        public boolean canTransitionTo(EventStatus next) {
            return next == COMPLETED;
        }
    },
    CANCELLED {
        @Override
        public boolean canTransitionTo(EventStatus next) {
            return next == CANCELLED;
        }
    };

    public abstract boolean canTransitionTo(EventStatus next);

    public void validateTransitionTo(EventStatus next) {
        if (canTransitionTo(next)) return;
        if (this == CANCELLED || this == COMPLETED) {
            throw new IllegalStateException("A " + this + " event cannot be reopened or changed");
        }
        if (next == COMPLETED) {
            throw new IllegalStateException("Only closed events can be marked completed");
        }
        if (next == OPEN) {
            throw new IllegalStateException("Only draft or closed events can be opened");
        }
        throw new IllegalStateException("An event must have a valid next status");
    }
}
