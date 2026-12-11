"""Stable merge sort implementation."""


def merge_sort(values):
    """Return a stable ascending sort of values without modifying it.

    Elements must support the less-than comparison. The function uses merge sort,
    with O(n log n) time and O(n) auxiliary space.
    """
    items = list(values)

    def sort(sequence):
        if len(sequence) <= 1:
            return sequence

        middle = len(sequence) // 2
        left = sort(sequence[:middle])
        right = sort(sequence[middle:])
        merged = []
        left_index = 0
        right_index = 0

        while left_index < len(left) and right_index < len(right):
            # Taking from the left on equality preserves the input order.
            if right[right_index] < left[left_index]:
                merged.append(right[right_index])
                right_index += 1
            else:
                merged.append(left[left_index])
                left_index += 1

        merged.extend(left[left_index:])
        merged.extend(right[right_index:])
        return merged

    return sort(items)
