from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import router
from app.api.student_routes import router as student_router
from app.api.teacher_routes import router as teacher_router
from app.api.user_admin_routes import router as user_admin_router
from app.api.activity_routes import router as activity_router
from app.api.analytics_routes import router as analytics_router
from app.api.messaging_routes import router as messaging_router
from app.api.payment_routes import router as payment_router
from app.api.class_routes import router as class_router
from app.api.term_routes import router as term_router
from app.api.school_routes import router as school_router
from app.api.calendar_routes import router as calendar_router
from app.api.notifications_routes import router as notifications_router
from app.api.reminder_routes import router as reminder_router
from app.api.frontdesk_routes import router as frontdesk_router
from app.api.lost_lead_routes import router as lost_lead_router
from app.api.lifecycle_routes import router as lifecycle_router
from app.api.bulk_billing_routes import router as bulk_billing_router
from app.api.debtors_routes import router as debtors_router
from app.api.receipt_routes import router as receipt_router
from app.api.pin_routes import router as pin_router
from app.api.cbt_routes import router as cbt_router
from app.api.enhanced_results_routes import router as enhanced_results_router
from app.api.workload_routes import router as workload_router
from app.api.transport_routes import router as transport_router
from app.api.timetable_routes import router as timetable_router
from app.api.docs import custom_openapi
from app.core.config import settings

app = FastAPI(
    title=settings.app_name,
    version="0.1.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# Set custom OpenAPI schema
app.openapi = custom_openapi

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(router, prefix=settings.api_prefix)
app.include_router(student_router, prefix=settings.api_prefix)
app.include_router(teacher_router, prefix=settings.api_prefix)
app.include_router(user_admin_router, prefix=settings.api_prefix)
app.include_router(activity_router, prefix=settings.api_prefix)
app.include_router(analytics_router, prefix=settings.api_prefix)
app.include_router(messaging_router, prefix=settings.api_prefix)
app.include_router(payment_router, prefix=settings.api_prefix)
app.include_router(class_router, prefix=settings.api_prefix)
app.include_router(term_router, prefix=settings.api_prefix)
app.include_router(school_router, prefix=settings.api_prefix)
app.include_router(calendar_router, prefix=settings.api_prefix)
app.include_router(notifications_router, prefix=settings.api_prefix)
app.include_router(reminder_router, prefix=settings.api_prefix)
app.include_router(frontdesk_router, prefix=settings.api_prefix)
app.include_router(lost_lead_router, prefix=settings.api_prefix)
app.include_router(lifecycle_router, prefix=settings.api_prefix)
app.include_router(bulk_billing_router, prefix=settings.api_prefix)
app.include_router(debtors_router, prefix=settings.api_prefix)
app.include_router(receipt_router, prefix=settings.api_prefix)
app.include_router(pin_router, prefix=settings.api_prefix)
app.include_router(cbt_router, prefix=settings.api_prefix)
app.include_router(enhanced_results_router, prefix=settings.api_prefix)
app.include_router(workload_router, prefix=settings.api_prefix)
app.include_router(transport_router, prefix=settings.api_prefix)
app.include_router(timetable_router, prefix=settings.api_prefix)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok", "service": settings.app_name}
