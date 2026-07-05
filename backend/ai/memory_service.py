import json
import asyncio
import cognee


class MemoryService:

    def remember_shipment(self, shipment):
        try:
            asyncio.run(
                cognee.remember(
                    data=json.dumps(shipment),
                    dataset_name="coldchain_shipments"
                )
            )
            print("✅ Shipment stored in Cognee")

        except Exception as e:
            print("Memory Error:", e)

    def recall_similar_shipments(self, question):
        try:
            result = asyncio.run(
                cognee.recall(
                    query_text=question,
                    datasets=["coldchain_shipments"],
                    top_k=5
                )
            )

            return result

        except Exception as e:
            print("Recall Error:", e)
            return []

    def improve_memory(self):
        try:
            asyncio.run(
                cognee.improve("coldchain_shipments")
            )
        except Exception as e:
            print(e)

    def forget_all(self):
        try:
            asyncio.run(
                cognee.forget(dataset="coldchain_shipments")
            )
        except Exception as e:
            print(e)


memory_service = MemoryService()