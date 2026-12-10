"""Simple sorting algorithms implemented with Python's standard features."""


def bubble_sort(numbers: list[int | float]) -> list[int | float]:
    """Return a new list containing *numbers* in ascending order.

    The input list is never modified. Bubble sort compares adjacent values and
    swaps them when they are out of order. It stops early when a pass makes no
    swaps, which means the remaining values are already sorted.
    """
    result = numbers.copy()

    for end in range(len(result) - 1, 0, -1):
        swapped = False

        for index in range(end):
            if result[index] > result[index + 1]:
                result[index], result[index + 1] = (
                    result[index + 1],
                    result[index],
                )
                swapped = True

        if not swapped:
            break

    return result
