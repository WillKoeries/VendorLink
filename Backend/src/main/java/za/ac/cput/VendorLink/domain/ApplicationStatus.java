package za.ac.cput.VendorLink.domain;

public enum ApplicationStatus {
    PENDING {
        @Override
        public boolean organizerMayMoveTo(ApplicationStatus next) {
            return next == APPROVED || next == REJECTED;
        }

        @Override
        public boolean vendorMayWithdraw() {
            return true;
        }
    },
    APPROVED {
        @Override
        public boolean organizerMayMoveTo(ApplicationStatus next) {
            return next == REJECTED;
        }

        @Override
        public boolean vendorMayWithdraw() {
            return true;
        }
    },
    REJECTED {
        @Override
        public boolean organizerMayMoveTo(ApplicationStatus next) {
            return next == APPROVED;
        }

        @Override
        public boolean vendorMayWithdraw() {
            return false;
        }
    },
    CANCELLED {
        @Override
        public boolean organizerMayMoveTo(ApplicationStatus next) {
            return false;
        }

        @Override
        public boolean vendorMayWithdraw() {
            return false;
        }
    };

    public abstract boolean organizerMayMoveTo(ApplicationStatus next);

    public abstract boolean vendorMayWithdraw();
}
