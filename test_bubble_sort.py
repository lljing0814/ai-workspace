"""Unit tests for bubble_sort."""

import unittest

from bubble_sort import bubble_sort


class BubbleSortTests(unittest.TestCase):
    def test_empty_list(self):
        self.assertEqual(bubble_sort([]), [])

    def test_single_element(self):
        self.assertEqual(bubble_sort([42]), [42])

    def test_already_sorted(self):
        self.assertEqual(bubble_sort([1, 2, 3, 4]), [1, 2, 3, 4])

    def test_reverse_sorted(self):
        self.assertEqual(bubble_sort([5, 4, 3, 2, 1]), [1, 2, 3, 4, 5])

    def test_duplicates_and_negative_numbers(self):
        self.assertEqual(
            bubble_sort([3, -1, 2, 3, -5, 2]),
            [-5, -1, 2, 2, 3, 3],
        )

    def test_float_numbers(self):
        self.assertEqual(
            bubble_sort([2.5, -1.5, 0.0, 2.5]),
            [-1.5, 0.0, 2.5, 2.5],
        )

    def test_input_list_is_not_modified(self):
        numbers = [3, 1, 2]

        result = bubble_sort(numbers)

        self.assertEqual(numbers, [3, 1, 2])
        self.assertEqual(result, [1, 2, 3])
        self.assertIsNot(result, numbers)


if __name__ == "__main__":
    unittest.main()
