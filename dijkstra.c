#include <stdio.h>
#include <stdlib.h>
#include <limits.h>

#define MAX_NODES 10
#define INF INT_MAX

int graph[MAX_NODES][MAX_NODES];
int dist[MAX_NODES];
int visited[MAX_NODES];
int n; /* number of airports */

/* Find the unvisited node with the minimum distance */
int minDistance() {
    int min = INF, minIndex = -1;
    for (int v = 0; v < n; v++) {
        if (!visited[v] && dist[v] <= min) {
            min = dist[v];
            minIndex = v;
        }
    }
    return minIndex;
}

void dijkstra(int src) {
    /* Initialise */
    for (int i = 0; i < n; i++) {
        dist[i]    = INF;
        visited[i] = 0;
    }
    dist[src] = 0;

    for (int count = 0; count < n - 1; count++) {
        int u = minDistance();
        if (u == -1) break; /* all remaining nodes are unreachable */

        visited[u] = 1;

        for (int v = 0; v < n; v++) {
            /* Relax edge u -> v if:
               - v not yet visited
               - there is a direct edge (cost > 0)
               - dist[u] is not INF
               - a shorter path is found                */
            if (!visited[v] &&
                graph[u][v] > 0 &&
                dist[u] != INF &&
                dist[u] + graph[u][v] < dist[v])
            {
                dist[v] = dist[u] + graph[u][v];
            }
        }
    }
}

int main() {
    /* Read number of airports */
    if (scanf("%d", &n) != 1 || n < 2 || n > MAX_NODES) {
        fprintf(stderr, "Invalid number of airports. Must be between 2 and %d.\n", MAX_NODES);
        return 1;
    }

    /* Read adjacency matrix */
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < n; j++) {
            if (scanf("%d", &graph[i][j]) != 1) {
                fprintf(stderr, "Error reading matrix value at [%d][%d].\n", i, j);
                return 1;
            }
        }
    }

    /* Read source airport */
    int src;
    if (scanf("%d", &src) != 1 || src < 0 || src >= n) {
        fprintf(stderr, "Invalid source airport. Must be between 0 and %d.\n", n - 1);
        return 1;
    }

    dijkstra(src);

    /* Print results */
    for (int i = 0; i < n; i++) {
        if (dist[i] == INF) {
            printf("Airport %d -> Cost = Unreachable\n", i);
        } else {
            printf("Airport %d -> Cost = %d\n", i, dist[i]);
        }
    }

    return 0;
}
