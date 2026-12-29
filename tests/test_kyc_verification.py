# tests/test_kyc_verification.py
import sys
import os
sys.path.insert(0, os.path.abspath("."))

from fastapi import HTTPException
from apps.api.app.routers.kyc import (
    submit_pan_for_verification,
    get_user_kyc_status,
    get_admin_kyc_review_queue,
    review_kyc_submission,
    PanSubmissionRequest,
    AdminKycReviewRequest,
)


def test_pan_format_validation():
    # 1. Reject invalid PAN format
    failed = False
    try:
        submit_pan_for_verification(
            PanSubmissionRequest(
                userId="usr_test_invalid",
                fullName="Test Trader",
                email="trader@example.com",
                panNumber="INVALID123",
                accountRole="USER",
            )
        )
    except HTTPException as exc:
        failed = True
        assert exc.status_code == 422
        assert "Invalid Indian PAN format" in exc.detail
    assert failed, "Expected HTTPException 422 for invalid PAN"


def test_creator_pan_and_admin_clearance_lifecycle():
    user_id = "usr_quant_creator_42"

    # 1. Submit Creator PAN & SEBI RA Registration
    submit_res = submit_pan_for_verification(
        PanSubmissionRequest(
            userId=user_id,
            fullName="Alpha Research LLP",
            email="alpha@sigmaspire.in",
            panNumber="AAACA1234A", # Firm/Company PAN
            dateOfBirth="2020-05-10",
            accountRole="CREATOR",
            entityName="Alpha Research LLP",
            sebiRaNumber="INH000016402",
        )
    )
    assert submit_res["panStatus"] == "PENDING_ADMIN_REVIEW"

    # 2. Verify Initial Gated Access (Workspace & Marketplace Locked)
    status_pre = get_user_kyc_status(user_id)
    assert status_pre["canAccessWorkspace"] is False
    assert status_pre["canPublishMarketplace"] is False
    assert len(status_pre["notifications"]) >= 1

    # 3. Staff Citadel: Verify User appears in Admin Review Queue
    queue_res = get_admin_kyc_review_queue()
    assert queue_res["success"] is True
    pending_ids = [item["userId"] for item in queue_res["queue"]]
    assert user_id in pending_ids

    # 4. Staff Citadel: Admin Approves Applicant
    review_res = review_kyc_submission(
        AdminKycReviewRequest(
            userId=user_id,
            action="APPROVE",
            reviewerStaffId="compliance_lead_01",
        )
    )
    assert review_res["panVerificationStatus"] == "VERIFIED"
    assert review_res["creatorApprovalStatus"] == "APPROVED"

    # 5. User Clearance: Workspace & Marketplace Publishing Unlocked
    status_post = get_user_kyc_status(user_id)
    assert status_post["canAccessWorkspace"] is True
    assert status_post["canPublishMarketplace"] is True
    assert status_post["panNumberMasked"] == "XXXXXX234A"
    assert status_post["assignedStaticIp"] is not None

    # Verify Approval notification was delivered
    notifications = status_post["notifications"]
    assert any("Access Granted" in n["title"] or "Approved" in n["title"] for n in notifications)


if __name__ == "__main__":
    test_pan_format_validation()
    print("Test 1 Passed: test_pan_format_validation")
    test_creator_pan_and_admin_clearance_lifecycle()
    print("Test 2 Passed: test_creator_pan_and_admin_clearance_lifecycle")
