from fastapi import APIRouter, HTTPException
from src.services.customers import customers_table
from src.v1.layer2.pipleline_routes_v2 import quotes_table

router = APIRouter()

def _scan_all(table) -> list:
    items = []
    kwargs = {}
    while True:
        response = table.scan(**kwargs)
        items.extend(response.get("Items", []))
        last_key = response.get("LastEvaluatedKey")
        if not last_key:
            break
        kwargs["ExclusiveStartKey"] = last_key
    return items

@router.get("/summary")
def get_dashboard_summary():
    try:
        customers = _scan_all(customers_table)
        real_customers = [
            c for c in customers
            if c.get("customerId") != "COUNTER#customers"
        ]
        total_customers = len(real_customers)
        with_quotes = len([
            c for c in real_customers
            if len(c.get("quotes", {})) > 0
        ])

        quotes = _scan_all(quotes_table)
        total_rfqs = len(quotes)
        approved = len([
            q for q in quotes
            if q.get("status") == "APPROVED"
        ])
        open_rfqs = total_rfqs - approved
        avg_confidence = (
            round(sum(q.get("overallConfidence", 0) for q in quotes) / total_rfqs, 1)
            if total_rfqs > 0 else 0
        )

        return {
            "total_customers": total_customers,
            "with_quotes": with_quotes,
            "without_quotes": total_customers - with_quotes,
            "total_rfqs": total_rfqs,
            "open_rfqs": open_rfqs,
            "approved": approved,
            "avg_confidence": avg_confidence,
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))