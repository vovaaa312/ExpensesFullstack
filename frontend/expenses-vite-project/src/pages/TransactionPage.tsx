import { useState, useEffect } from 'react';
import { Table, Button, Container, Form, Modal, Alert, Card, Row, Col, Pagination } from 'react-bootstrap';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, PieChart, Pie, Cell } from 'recharts';
import { transactionService } from '../services/transactionService';
import {Transaction} from "../models/transaction.ts";



interface TransactionPageProps<T extends Transaction> {
    title: string;
    service: typeof transactionService;
    categories: string[];
    isExpense: boolean; // Flag to determine if price field is needed
}

const TransactionPage = <T extends Transaction>({ title, service, categories, isExpense }: TransactionPageProps<T>) => {
    const [transactions, setTransactions] = useState<T[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [showModal, setShowModal] = useState(false);
    const [currentTransaction, setCurrentTransaction] = useState<Partial<T>>({});
    const [searchQuery, setSearchQuery] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage] = useState(10);
    const [sortField, setSortField] = useState<keyof T | ''>('');
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

    useEffect(() => {
        fetchTransactions();
    }, []);

    useEffect(() => {
        const applyFilters = async () => {
            try {
                setLoading(true);
                let data: T[];
                const type = isExpense ? 'expenses' : 'incomes';
                if (!startDate && !endDate) {
                    data = await service.findAll(type);
                } else if (startDate && !endDate) {
                    data = await service.findByDateAfter(startDate, type);
                } else if (!startDate && endDate) {
                    data = await service.findByDateBefore(endDate, type);
                } else {
                    data = await service.findByDateRange(startDate, endDate, type);
                }
                setTransactions(data);
                setCurrentPage(1);
                setError(null);
            } catch (err) {
                setError('Failed to fetch transactions by date range');
            } finally {
                setLoading(false);
            }
        };
        applyFilters();
    }, [startDate, endDate, service, isExpense]);

    const fetchTransactions = async () => {
        try {
            setLoading(true);
            const type = isExpense ? 'expenses' : 'incomes';
            const data = await service.findAll(type);
            setTransactions(data);
            setError(null);
            setCurrentPage(1);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to fetch transactions');
        } finally {
            setLoading(false);
        }
    };

    const handleSort = (field: keyof T) => {
        const newOrder = sortField === field && sortOrder === 'asc' ? 'desc' : 'asc';
        setSortField(field);
        setSortOrder(newOrder);

        const sortedTransactions = [...transactions].sort((a, b) => {
            let valueA = a[field];
            let valueB = b[field];

            if (field === 'date') {
                valueA = new Date(valueA as string).getTime();
                valueB = new Date(valueB as string).getTime();
            } else if (typeof valueA === 'string' && typeof valueB === 'string') {
                valueA = valueA.toLowerCase();
                valueB = valueB.toLowerCase();
            }

            if (valueA < valueB) return newOrder === 'asc' ? -1 : 1;
            if (valueA > valueB) return newOrder === 'asc' ? 1 : -1;
            return 0;
        });

        setTransactions(sortedTransactions);
        setCurrentPage(1);
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setCurrentTransaction(prev => ({
            ...prev,
            [name]: name === 'price' || name === 'amount' ? parseFloat(value) || 0 : value,
        }));
    };

    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSearchQuery(e.target.value);
        setCurrentPage(1);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const type = isExpense ? 'expenses' : 'incomes';
            const transactionData = {
                name: currentTransaction.name || '',
                description: currentTransaction.description || '',
                amount: currentTransaction.amount || 0,
                price: isExpense ? currentTransaction.price || 0 : undefined,
                category: currentTransaction.category || '',
                date: currentTransaction.date || new Date().toISOString(),
            };

            if (currentTransaction.id) {
                await service.update({ ...transactionData, id: currentTransaction.id, userId: currentTransaction.userId } as T, type);
            } else {
                // Ensure all required fields are provided before sending
                const validatedData = {
                    ...transactionData,
                    name: transactionData.name || 'Unnamed', // Default value if empty
                    description: transactionData.description || '',
                    amount: transactionData.amount || 0,
                    category: transactionData.category || categories[0] || '', // Default to first category
                    date: transactionData.date,
                };
                await service.add(validatedData, type);
            }
            setShowModal(false);
            fetchTransactions();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Operation failed');
        }
    };

    const handleEdit = (transaction: T) => {
        setCurrentTransaction(transaction);
        setShowModal(true);
    };

    const handleDelete = async (id: string) => {
        const isConfirmed = window.confirm('Are you sure you want to delete?');
        if (!isConfirmed) return;
        try {
            const type = isExpense ? 'expenses' : 'incomes';
            await service.delete(id, type);
            fetchTransactions();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Delete failed');
        }
    };

    const handleClearFilters = async () => {
        setStartDate('');
        setEndDate('');
        setSearchQuery('');
        setCurrentPage(1);
        await fetchTransactions();
    };

    const filteredTransactions = transactions.filter(transaction =>
        (transaction.name ?? '').toLowerCase().includes(searchQuery.toLowerCase())
    );

    const indexOfLastTransaction = currentPage * itemsPerPage;
    const indexOfFirstTransaction = indexOfLastTransaction - itemsPerPage;
    const currentTransactions = filteredTransactions.slice(indexOfFirstTransaction, indexOfLastTransaction);
    const totalPages = Math.ceil(filteredTransactions.length / itemsPerPage);

    const totalValue = transactions.reduce((sum, transaction) => {
        return sum + (isExpense ? (transaction.price || 0) * transaction.amount : transaction.amount);
    }, 0);

    const transactionsByCategory = categories
        .map(category => ({
            name: category,
            value: transactions
                .filter(transaction => transaction.category === category)
                .reduce((sum, transaction) => {
                    return sum + (isExpense ? (transaction.price || 0) * transaction.amount : transaction.amount);
                }, 0),
        }))
        .filter(item => item.value > 0);

    const transactionsByDate = transactions
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
        .map(transaction => ({
            date: new Date(transaction.date).toLocaleDateString(),
            amount: isExpense ? (transaction.price || 0) * transaction.amount : transaction.amount,
        }))
        .reduce((acc: { date: string; amount: number }[], curr) => {
            const existing = acc.find(item => item.date === curr.date);
            if (existing) {
                existing.amount += curr.amount;
            } else {
                acc.push(curr);
            }
            return acc;
        }, []);

    const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#FF6F61', '#6A5ACD'];

    return (
        <Container className="mt-4">
            <Row className="mb-4">
                <Col>
                    <h1>{title}</h1>
                </Col>
                <Col className="text-end">
                    <Button
                        variant="primary"
                        onClick={() => {
                            setCurrentTransaction({});
                            setShowModal(true);
                        }}
                    >
                        Add {isExpense ? 'Expense' : 'Income'}
                    </Button>
                </Col>
            </Row>

            <Row className="mb-4">
                <Col md={4}>
                    <Card>
                        <Card.Body>
                            <Card.Title>Total {isExpense ? 'Expenses' : 'Incomes'}</Card.Title>
                            <Card.Text className="fs-4">{totalValue.toFixed(2)}</Card.Text>
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={4}>
                    <Card>
                        <Card.Body>
                            <Card.Title>This Month</Card.Title>
                            <Card.Text className="fs-4">
                                {transactions
                                    .filter(t => new Date(t.date).getMonth() === new Date().getMonth())
                                    .reduce((sum, t) => {
                                        return sum + (isExpense ? (t.price || 0) * t.amount : t.amount);
                                    }, 0)
                                    .toFixed(2)}
                            </Card.Text>
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={4}>
                    <Card>
                        <Card.Body>
                            <Card.Title>Last Month</Card.Title>
                            <Card.Text className="fs-4">
                                {transactions
                                    .filter(t => new Date(t.date).getMonth() === new Date().getMonth() - 1)
                                    .reduce((sum, t) => {
                                        return sum + (isExpense ? (t.price || 0) * t.amount : t.amount);
                                    }, 0)
                                    .toFixed(2)}
                            </Card.Text>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>

            <Row className="mb-4">
                <Col md={6}>
                    <Card>
                        <Card.Body>
                            <Card.Title>{isExpense ? 'Expenses' : 'Incomes'} by Category</Card.Title>
                            <PieChart width={400} height={300}>
                                <Pie
                                    data={transactionsByCategory}
                                    cx={200}
                                    cy={150}
                                    outerRadius={100}
                                    fill="#8884d8"
                                    dataKey="value"
                                    label
                                >
                                    {transactionsByCategory.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                                <Legend />
                            </PieChart>
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={6}>
                    <Card>
                        <Card.Body>
                            <Card.Title>{isExpense ? 'Expenses' : 'Incomes'} Over Time</Card.Title>
                            <LineChart width={500} height={300} data={transactionsByDate}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="date" />
                                <YAxis />
                                <Tooltip />
                                <Legend />
                                <Line
                                    type="monotone"
                                    dataKey="amount"
                                    stroke={isExpense ? '#8884d8' : '#82ca9d'}
                                />
                            </LineChart>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>

            <Form.Group className="mb-3">
                <Form.Control
                    type="text"
                    placeholder="Search by name"
                    value={searchQuery}
                    onChange={handleSearchChange}
                />
            </Form.Group>

            <Form className="mb-3 d-flex align-items-end">
                <Form.Group className="me-2" style={{ flex: 1 }}>
                    <Form.Label>Start Date</Form.Label>
                    <Form.Control
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                    />
                </Form.Group>
                <Form.Group className="me-2" style={{ flex: 1 }}>
                    <Form.Label>End Date</Form.Label>
                    <Form.Control
                        type="date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                    />
                </Form.Group>
                <Button
                    variant="secondary"
                    onClick={handleClearFilters}
                    style={{ alignSelf: 'flex-end' }}
                >
                    Clear Filters
                </Button>
            </Form>

            {error && <Alert variant="danger">{error}</Alert>}

            {loading ? (
                <p>Loading...</p>
            ) : (
                <>
                    <Table striped bordered hover>
                        <thead>
                        <tr>
                            <th onClick={() => handleSort('name')} style={{ cursor: 'pointer' }}>
                                Name {sortField === 'name' && (sortOrder === 'asc' ? '↑' : '↓')}
                            </th>
                            <th onClick={() => handleSort('description')} style={{ cursor: 'pointer' }}>
                                Description {sortField === 'description' && (sortOrder === 'asc' ? '↑' : '↓')}
                            </th>
                            {isExpense && (
                                <th onClick={() => handleSort('price')} style={{ cursor: 'pointer' }}>
                                    Price {sortField === 'price' && (sortOrder === 'asc' ? '↑' : '↓')}
                                </th>
                            )}
                            <th onClick={() => handleSort('amount')} style={{ cursor: 'pointer' }}>
                                Amount {sortField === 'amount' && (sortOrder === 'asc' ? '↑' : '↓')}
                            </th>
                            <th onClick={() => handleSort('category')} style={{ cursor: 'pointer' }}>
                                Category {sortField === 'category' && (sortOrder === 'asc' ? '↑' : '↓')}
                            </th>
                            <th onClick={() => handleSort('date')} style={{ cursor: 'pointer' }}>
                                Date {sortField === 'date' && (sortOrder === 'asc' ? '↑' : '↓')}
                            </th>
                            <th>Actions</th>
                        </tr>
                        </thead>
                        <tbody>
                        {currentTransactions.map(transaction => (
                            <tr key={transaction.id}>
                                <td>{transaction.name}</td>
                                <td>{transaction.description}</td>
                                {isExpense && <td>{transaction.price}</td>}
                                <td>{transaction.amount}</td>
                                <td>{transaction.category}</td>
                                <td>{new Date(transaction.date).toLocaleDateString()}</td>
                                <td>
                                    <Button
                                        variant="info"
                                        size="sm"
                                        className="me-2"
                                        onClick={() => handleEdit(transaction)}
                                    >
                                        Edit
                                    </Button>
                                    <Button
                                        variant="danger"
                                        size="sm"
                                        onClick={() => handleDelete(transaction.id)}
                                    >
                                        Delete
                                    </Button>
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </Table>
                    <Pagination>
                        {Array.from({ length: totalPages }, (_, i) => (
                            <Pagination.Item
                                key={i + 1}
                                active={i + 1 === currentPage}
                                onClick={() => setCurrentPage(i + 1)}
                            >
                                {i + 1}
                            </Pagination.Item>
                        ))}
                    </Pagination>
                </>
            )}

            <Modal show={showModal} onHide={() => setShowModal(false)}>
                <Modal.Header closeButton>
                    <Modal.Title>{currentTransaction.id ? 'Edit' : 'Add'} {isExpense ? 'Expense' : 'Income'}</Modal.Title>
                </Modal.Header>
                <Form onSubmit={handleSubmit}>
                    <Modal.Body>
                        <Form.Group className="mb-3">
                            <Form.Label>Name</Form.Label>
                            <Form.Control
                                type="text"
                                name="name"
                                value={currentTransaction.name || ''}
                                onChange={handleInputChange}
                                required
                            />
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Description</Form.Label>
                            <Form.Control
                                type="text"
                                name="description"
                                value={currentTransaction.description || ''}
                                onChange={handleInputChange}
                            />
                        </Form.Group>
                        {isExpense && (
                            <Form.Group className="mb-3">
                                <Form.Label>Price</Form.Label>
                                <Form.Control
                                    type="number"
                                    name="price"
                                    value={currentTransaction.price || ''}
                                    onChange={handleInputChange}
                                    required
                                    min="0"
                                    step="0.01"
                                />
                            </Form.Group>
                        )}
                        <Form.Group className="mb-3">
                            <Form.Label>Amount</Form.Label>
                            <Form.Control
                                type="number"
                                name="amount"
                                value={currentTransaction.amount || ''}
                                onChange={handleInputChange}
                                required
                                min="0"
                                step="0.01"
                            />
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Category</Form.Label>
                            <Form.Select
                                name="category"
                                value={currentTransaction.category || ''}
                                onChange={handleInputChange}
                                required
                            >
                                <option value="">Select category</option>
                                {categories.map(category => (
                                    <option key={category} value={category}>
                                        {category}
                                    </option>
                                ))}
                            </Form.Select>
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Date</Form.Label>
                            <Form.Control
                                type="date"
                                name="date"
                                value={
                                    currentTransaction.date
                                        ? new Date(currentTransaction.date).toISOString().split('T')[0]
                                        : ''
                                }
                                onChange={handleInputChange}
                                required
                            />
                        </Form.Group>
                    </Modal.Body>
                    <Modal.Footer>
                        <Button variant="secondary" onClick={() => setShowModal(false)}>
                            Close
                        </Button>
                        <Button variant="primary" type="submit">
                            Save
                        </Button>
                    </Modal.Footer>
                </Form>
            </Modal>
        </Container>
    );
};

export default TransactionPage;