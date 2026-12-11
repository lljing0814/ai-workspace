import unittest

from merge_sort import merge_sort


class Record:
    def __init__(self, key, name):
        self.key = key
        self.name = name

    def __lt__(self, other):
        return self.key < other.key


class MergeSortTests(unittest.TestCase):
    def test_empty_list(self):
        self.assertEqual(merge_sort([]), [])

    def test_single_element(self):
        self.assertEqual(merge_sort([7]), [7])

    def test_already_sorted(self):
        self.assertEqual(merge_sort([1, 2, 3, 4]), [1, 2, 3, 4])

    def test_reverse_order(self):
        self.assertEqual(merge_sort([5, 4, 3, 2, 1]), [1, 2, 3, 4, 5])

    def test_duplicates_and_negative_values(self):
        self.assertEqual(merge_sort([3, -1, 2, 3, 0, -1]), [-1, -1, 0, 2, 3, 3])

    def test_input_is_not_modified(self):
        values = [4, 1, 3, 2]
        original = values[:]
        result = merge_sort(values)
        self.assertEqual(result, [1, 2, 3, 4])
        self.assertEqual(values, original)
        self.assertIsNot(result, values)

    def test_equal_keys_keep_input_order(self):
        values = [Record(2, 'first'), Record(1, 'middle'), Record(2, 'second')]
        result = merge_sort(values)
        self.assertEqual([item.name for item in result], ['middle', 'first', 'second'])


if __name__ == '__main__':
    unittest.main()
