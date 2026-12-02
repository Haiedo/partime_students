package com.gr7.backend.entity;

/**
 * Trạng thái tin: PENDING (chờ duyệt) → OPEN (đang tuyển) → FILLED (đã đủ người) → COMPLETED (hoàn thành).
 * REJECTED: quản trị viên từ chối duyệt (NTD có thể sửa để gửi duyệt lại).
 * CLOSED: nhà tuyển dụng đóng tin giữa chừng (mở lại được → OPEN).
 * Hoàn thành công việc được từ OPEN, FILLED hoặc CLOSED, miễn là đã nhận ít nhất 1 sinh viên
 * (kiểm tra trong JobService) – NTD không phải nhận đủ số người tối đa mới hoàn thành được.
 */
public enum JobStatus {
    PENDING, OPEN, FILLED, COMPLETED, CLOSED, REJECTED;

    public boolean canMoveTo(JobStatus next) {
        if (next == FILLED) return this == OPEN;
        if (next == COMPLETED) return this == OPEN || this == FILLED || this == CLOSED;
        return false;
    }

    /** Tin đã đóng hoặc đã chuyển "Đã đủ người" có thể mở lại để nhận thêm đơn. */
    public boolean canReopen() {
        return this == CLOSED || this == FILLED;
    }
}