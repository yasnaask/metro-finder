import heapq

# خب اینجا قلب ماجراست - الگوریتم دایکسترا
# همون چیزی که تو درس ساختار داده یاد گرفتیم فقط اینبار واقعی استفاده می‌کنیم


def shortest_path(graph, origin, destination):
    """
    دایکسترا رو اجرا می‌کنه و کوتاه‌ترین مسیر بین دو ایستگاه رو برمی‌گردونه
    graph یه دیکشنری‌ه که هر ایستگاه رو به همسایه‌هاش وصل می‌کنه
    """

    # اگه مبدا و مقصد یکی بودن که کار نداریم
    if origin == destination:
        return [origin], 0

    # فاصله همه ایستگاه‌ها رو بی‌نهایت می‌ذاریم
    dist = {node: float('inf') for node in graph}
    dist[origin] = 0

    # قبلی‌ها رو نگه می‌داریم که بتونیم مسیر رو بازسازی کنیم
    prev = {node: None for node in graph}

    # priority queue - کمترین فاصله اول بیاد بیرون
    queue = [(0, origin)]

    visited = set()

    while queue:
        current_dist, current = heapq.heappop(queue)

        # اگه قبلاً بازدید کردیم رد کن
        if current in visited:
            continue
        visited.add(current)

        # رسیدیم به مقصد؟ تموم کن
        if current == destination:
            break

        # همسایه‌ها رو چک کن
        for neighbor, weight in graph[current].items():
            if neighbor in visited:
                continue

            new_dist = current_dist + weight
            if new_dist < dist[neighbor]:
                dist[neighbor] = new_dist
                prev[neighbor] = current
                heapq.heappush(queue, (new_dist, neighbor))

    # اگه مقصد قابل دسترس نبود
    if dist[destination] == float('inf'):
        return None, None

    # مسیر رو از آخر به اول بازسازی می‌کنیم
    path = []
    current = destination
    while current is not None:
        path.append(current)
        current = prev[current]

    path.reverse()
    return path, dist[destination]
