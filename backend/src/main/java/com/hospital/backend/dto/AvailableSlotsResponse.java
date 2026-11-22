package com.hospital.backend.dto;

import java.util.List;

public class AvailableSlotsResponse {
    private Long doctorId;
    private String doctorName;
    private String shiftBlock; // MORNING or EVENING
    private String shiftLabel; // "Morning: 10:00 AM - 2:00 PM"
    private List<SlotInfo> slots;

    public static class SlotInfo {
        private String time; // "HH:mm"
        private boolean available;

        public SlotInfo(String time, boolean available) {
            this.time = time;
            this.available = available;
        }

        public String getTime() { return time; }
        public void setTime(String time) { this.time = time; }
        public boolean isAvailable() { return available; }
        public void setAvailable(boolean available) { this.available = available; }
    }

    public Long getDoctorId() { return doctorId; }
    public void setDoctorId(Long doctorId) { this.doctorId = doctorId; }
    public String getDoctorName() { return doctorName; }
    public void setDoctorName(String doctorName) { this.doctorName = doctorName; }
    public String getShiftBlock() { return shiftBlock; }
    public void setShiftBlock(String shiftBlock) { this.shiftBlock = shiftBlock; }
    public String getShiftLabel() { return shiftLabel; }
    public void setShiftLabel(String shiftLabel) { this.shiftLabel = shiftLabel; }
    public List<SlotInfo> getSlots() { return slots; }
    public void setSlots(List<SlotInfo> slots) { this.slots = slots; }
}

