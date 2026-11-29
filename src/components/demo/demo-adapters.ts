import type {
    DemoConsultation,
    DemoSeminar,
    DemoState,
} from "@/components/provider/demo-provider";
import type { Consultation } from "@/lib/dal/consultation";
import type {
    CalendarEventItem,
    SeminarProposalWithDetails,
} from "@/lib/dal/seminar";
import type { CalendarEventType } from "@/lib/constants/calendar";

export function toConsultation(c: DemoConsultation): Consultation {
    return {
        id: c.id,
        lecturer_nip: c.lecturer_nip,
        student_nim: c.student_nim,
        consultation_date: c.consultation_date ? new Date(c.consultation_date) : null,
        status: c.status as Consultation["status"],
        venue: c.venue,
        student_notes: c.student_notes,
        reject_reason: null,
        student_name: c.student_name,
        lecturer_name: c.lecturer_name,
        student_image: undefined,
        lecturer_image: c.lecturer_image ?? undefined,
        thesis_title: c.thesis_title ?? undefined,
        is_thesis: c.is_thesis,
        lecturer_role: c.lecturer_role,
        created_at: c.created_at,
        updated_at: c.updated_at,
        current_qr_token: null,
    };
}

export function toSeminarWithDetails(
    seminar: DemoSeminar | null,
    state: DemoState,
    seminarType: CalendarEventType
): SeminarProposalWithDetails[] {
    if (!seminar) return [];
    return [
        {
            id: seminar.id,
            thesis_id: seminar.thesis_id,
            student_nim: state.student_nim,
            student_name: state.student_name,
            student_image: state.student_image,
            thesis_title: state.thesis.title,
            scheduled_date: seminar.scheduled_date,
            venue: seminar.venue,
            status: seminar.status,
            score: seminar.score,
            rejection_reason: seminar.rejection_reason,
            created_at: state.thesis.created_at,
            document_url: seminar.document_url,
            seminar_type: seminarType,
            lecturers: state.lecturers.map((l) => ({
                nip: l.nip,
                name: l.name,
                image: l.image,
                role: l.role,
                position: l.position,
                score: seminar.score,
            })),
        },
    ];
}

export function toCalendarEvents(state: DemoState): CalendarEventItem[] {
    const events: CalendarEventItem[] = [];

    const pushSeminar = (seminar: DemoSeminar | null, type: CalendarEventType) => {
        if (!seminar?.scheduled_date || seminar.status === "rejected") return;
        const [item] = toSeminarWithDetails(seminar, state, type);
        if (item && item.scheduled_date) {
            events.push({
                ...item,
                scheduled_date: item.scheduled_date,
                seminar_type: type,
            });
        }
    };

    pushSeminar(state.seminar_proposal, "proposal");
    pushSeminar(state.seminar_hasil, "hasil");
    pushSeminar(state.pendadaran, "pendadaran");

    state.consultations.forEach((c) => {
        if (!c.consultation_date || c.status === "rejected") return;
        events.push({
            id: c.id,
            thesis_id: state.thesis.id,
            student_nim: c.student_nim,
            student_name: c.student_name,
            student_image: state.student_image,
            thesis_title: c.thesis_title,
            scheduled_date: c.consultation_date,
            venue: c.venue,
            status: c.status,
            score: null,
            rejection_reason: null,
            created_at: c.created_at,
            seminar_type: "konsultasi",
            lecturers: [
                {
                    nip: c.lecturer_nip,
                    name: c.lecturer_name,
                    image: c.lecturer_image,
                    role: c.lecturer_role,
                    position: 1,
                },
            ],
        });
    });

    return events;
}
