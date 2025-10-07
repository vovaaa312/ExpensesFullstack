//
// // ExpensesPage Component
// import { useState, useEffect } from 'react';
// import { Table, Button, Container, Form, Modal, Alert, Card, Row, Col } from 'react-bootstrap';
// import { Expense } from '../models/expense';
// import { expenseCategories, ExpenseCategory, expenseService } from '../services/expenseService';
// import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, PieChart, Pie, Cell, BarChart, Bar } from 'recharts';
//
// const ExpensesPage = () => {
//     const [expenses, setExpenses] = useState<Expense[]>([]);
//     const [loading, setLoading] = useState(true);
//     const [error, setError] = useState<string | null>(null);
//     const [showModal, setShowModal] = useState(false);
//     const [currentExpense, setCurrentExpense] = useState<Partial<Expense>>({});
//     const [categories] = useState<ExpenseCategory[]>(expenseCategories);
//     const [searchQuery, setSearchQuery] = useState('');
//     const [sortField, setSortField] = useState<keyof Expense | ''>('');
//     const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
//     const [startDate, setStartDate] = useState('');
//     const [endDate, setEndDate] = useState('');
//
//     useEffect(() => {
//         fetchExpenses();
//     }, []);
//
//     // Effect to handle automatic filtering when date changes
//     useEffect(() => {
//         const applyFilters = async () => {
//             try {
//                 setLoading(true);
//                 if (!startDate && !endDate) {
//                     const data = await expenseService.findAll();
//                     setExpenses(data);
//                 } else if (startDate && !endDate) {
//                     const data = await expenseService.findByDateAfter(startDate);
//                     setExpenses(data);
//                 } else if (!startDate && endDate) {
//                     const data = await expenseService.findByDateBefore(endDate);
//                     setExpenses(data);
//                 } else {
//                     const data = await expenseService.findByDateRange(startDate, endDate);
//                     setExpenses(data);
//                 }
//                 setError(null);
//             } catch (err) {
//                 setError('Failed to fetch expenses by date range');
//             } finally {
//                 setLoading(false);
//             }
//         };
//
//         applyFilters();
//     }, [startDate, endDate]);
//
//     const fetchExpenses = async () => {
//         try {
//             setLoading(true);
//             const data = await expenseService.findAll();
//             setExpenses(data);
//             setError(null);
//             console.log("fetched data:\n" + JSON.stringify(data, null, 2));
//         } catch (err) {
//             setError(err instanceof Error ? err.message : 'Failed to fetch expenses');
//         } finally {
//             setLoading(false);
//         }
//     };
//
//     const handleSort = (field: keyof Expense) => {
//         const newOrder = sortField === field && sortOrder === 'asc' ? 'desc' : 'asc';
//         setSortField(field);
//         setSortOrder(newOrder);
//
//         const sortedExpenses = [...expenses].sort((a, b) => {
//             let valueA = a[field];
//             let valueB = b[field];
//
//             if (field === 'date') {
//                 valueA = new Date(valueA).getTime();
//                 valueB = new Date(valueB).getTime();
//             } else if (typeof valueA === 'string' && typeof valueB === 'string') {
//                 valueA = valueA.toLowerCase();
//                 valueB = valueB.toLowerCase();
//             }
//
//             if (valueA < valueB) return newOrder === 'asc' ? -1 : 1;
//             if (valueA > valueB) return newOrder === 'asc' ? 1 : -1;
//             return 0;
//         });
//
//         setExpenses(sortedExpenses);
//     };
//
//     const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
//         const { name, value } = e.target;
//         setCurrentExpense(prev => ({
//             ...prev,
//             [name]: name === 'price' || name === 'amount' ? parseFloat(value) || 0 : value,
//         }));
//     };
//
//     const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//         setSearchQuery(e.target.value);
//     };
//
//     const handleSubmit = async (e: React.FormEvent) => {
//         e.preventDefault();
//         try {
//             if (currentExpense.id) {
//                 await expenseService.update(currentExpense as Expense);
//             } else {
//                 await expenseService.add({
//                     name: currentExpense.name || '',
//                     description: currentExpense.description || '',
//                     price: currentExpense.price || 0,
//                     amount: currentExpense.amount || 0,
//                     category: currentExpense.category || '',
//                     date: currentExpense.date || new Date().toISOString(),
//                     userId: '',
//                 });
//             }
//             setShowModal(false);
//             fetchExpenses();
//         } catch (err) {
//             setError(err instanceof Error ? err.message : 'Operation failed');
//         }
//     };
//
//     const handleEdit = (expense: Expense) => {
//         setCurrentExpense(expense);
//         setShowModal(true);
//     };
//
//     const handleDelete = async (id: string) => {
//         const isConfirmed = window.confirm('Are you sure you want to delete?');
//         if (!isConfirmed) return;
//         try {
//             await expenseService.delete(id);
//             fetchExpenses();
//         } catch (err) {
//             setError(err instanceof Error ? err.message : 'Delete failed');
//         }
//     };
//
//     const handleClearFilters = async () => {
//         setStartDate('');
//         setEndDate('');
//         setSearchQuery('');
//         await fetchExpenses();
//     };
//
//     const filteredExpenses = expenses.filter(expense =>
//         expense.name.toLowerCase().includes(searchQuery.toLowerCase())
//     );
//
//     const totalExpenses = expenses.reduce((sum, expense) => sum + (expense.price * expense.amount), 0);
//     const expensesByCategory = categories.map(category => ({
//         name: category,
//         value: expenses
//             .filter(expense => expense.category === category)
//             .reduce((sum, expense) => sum + (expense.price * expense.amount), 0),
//     })).filter(item => item.value > 0);
//
//     const expensesByDate = expenses
//         .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
//         .map(expense => ({
//             date: new Date(expense.date).toLocaleDateString(),
//             amount: expense.price * expense.amount,
//         }))
//         .reduce((acc: { date: string; amount: number }[], curr) => {
//             const existing = acc.find(item => item.date === curr.date);
//             if (existing) {
//                 existing.amount += curr.amount;
//             } else {
//                 acc.push(curr);
//             }
//             return acc;
//         }, []);
//
//     const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#FF6F61', '#6A5ACD'];
//
//     return (
//         <Container className="mt-4">
//             <Row className="mb-4">
//                 <Col>
//                     <h1>Expenses Overview</h1>
//                 </Col>
//                 <Col className="text-end">
//                     <Button variant="primary" onClick={() => {
//                         setCurrentExpense({});
//                         setShowModal(true);
//                     }}>
//                         Add Expense
//                     </Button>
//                 </Col>
//             </Row>
//
//             <Row className="mb-4">
//                 <Col md={4}>
//                     <Card>
//                         <Card.Body>
//                             <Card.Title>Total Expenses</Card.Title>
//                             <Card.Text className="fs-4">{totalExpenses.toFixed(2)}</Card.Text>
//                         </Card.Body>
//                     </Card>
//                 </Col>
//                 <Col md={4}>
//                     <Card>
//                         <Card.Body>
//                             <Card.Title>This Month</Card.Title>
//                             <Card.Text className="fs-4">
//                                 {expenses
//                                     .filter(exp => new Date(exp.date).getMonth() === new Date().getMonth())
//                                     .reduce((sum, exp) => sum + (exp.price * exp.amount), 0)
//                                     .toFixed(2)}
//                             </Card.Text>
//                         </Card.Body>
//                     </Card>
//                 </Col>
//                 <Col md={4}>
//                     <Card>
//                         <Card.Body>
//                             <Card.Title>Last Month</Card.Title>
//                             <Card.Text className="fs-4">
//                                 {expenses
//                                     .filter(exp => new Date(exp.date).getMonth() === new Date().getMonth() - 1)
//                                     .reduce((sum, exp) => sum + (exp.price * exp.amount), 0)
//                                     .toFixed(2)}
//                             </Card.Text>
//                         </Card.Body>
//                     </Card>
//                 </Col>
//             </Row>
//
//             <Row className="mb-4">
//                 <Col md={6}>
//                     <Card>
//                         <Card.Body>
//                             <Card.Title>Expenses by Category</Card.Title>
//                             <PieChart width={400} height={300}>
//                                 <Pie
//                                     data={expensesByCategory}
//                                     cx={200}
//                                     cy={150}
//                                     outerRadius={100}
//                                     fill="#8884d8"
//                                     dataKey="value"
//                                     label
//                                 >
//                                     {expensesByCategory.map((entry, index) => (
//                                         <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
//                                     ))}
//                                 </Pie>
//                                 <Tooltip />
//                                 <Legend />
//                             </PieChart>
//                         </Card.Body>
//                     </Card>
//                 </Col>
//                 <Col md={6}>
//                     <Card>
//                         <Card.Body>
//                             <Card.Title>Expenses Over Time</Card.Title>
//                             <LineChart width={500} height={300} data={expensesByDate}>
//                                 <CartesianGrid strokeDasharray="3 3" />
//                                 <XAxis dataKey="date" />
//                                 <YAxis />
//                                 <Tooltip />
//                                 <Legend />
//                                 <Line type="monotone" dataKey="amount" stroke="#8884d8" />
//                             </LineChart>
//                         </Card.Body>
//                     </Card>
//                 </Col>
//             </Row>
//
//             <Form.Group className="mb-3">
//                 <Form.Control
//                     type="text"
//                     placeholder="Search by name"
//                     value={searchQuery}
//                     onChange={handleSearchChange}
//                 />
//             </Form.Group>
//
//             <Form className="mb-3 d-flex align-items-end">
//                 <Form.Group className="me-2" style={{ flex: 1 }}>
//                     <Form.Label>Start Date</Form.Label>
//                     <Form.Control
//                         type="date"
//                         value={startDate}
//                         onChange={(e) => setStartDate(e.target.value)}
//                     />
//                 </Form.Group>
//                 <Form.Group className="me-2" style={{ flex: 1 }}>
//                     <Form.Label>End Date</Form.Label>
//                     <Form.Control
//                         type="date"
//                         value={endDate}
//                         onChange={(e) => setEndDate(e.target.value)}
//                     />
//                 </Form.Group>
//                 <Button variant="secondary" onClick={handleClearFilters} style={{ alignSelf: 'flex-end' }}>
//                     Clear Filters
//                 </Button>
//             </Form>
//
//             {error && <Alert variant="danger">{error}</Alert>}
//
//             {loading ? (
//                 <p>Loading...</p>
//             ) : (
//                 <Table striped bordered hover>
//                     <thead>
//                     <tr>
//                         <th onClick={() => handleSort('name')} style={{ cursor: 'pointer' }}>
//                             Name {sortField === 'name' && (sortOrder === 'asc' ? '↑' : '↓')}
//                         </th>
//                         <th onClick={() => handleSort('description')} style={{ cursor: 'pointer' }}>
//                             Description {sortField === 'description' && (sortOrder === 'asc' ? '↑' : '↓')}
//                         </th>
//                         <th onClick={() => handleSort('price')} style={{ cursor: 'pointer' }}>
//                             Price {sortField === 'price' && (sortOrder === 'asc' ? '↑' : '↓')}
//                         </th>
//                         <th onClick={() => handleSort('amount')} style={{ cursor: 'pointer' }}>
//                             Amount {sortField === 'amount' && (sortOrder === 'asc' ? '↑' : '↓')}
//                         </th>
//                         <th onClick={() => handleSort('category')} style={{ cursor: 'pointer' }}>
//                             Category {sortField === 'category' && (sortOrder === 'asc' ? '↑' : '↓')}
//                         </th>
//                         <th onClick={() => handleSort('date')} style={{ cursor: 'pointer' }}>
//                             Date {sortField === 'date' && (sortOrder === 'asc' ? '↑' : '↓')}
//                         </th>
//                         <th>Actions</th>
//                     </tr>
//                     </thead>
//                     <tbody>
//                     {filteredExpenses.map(expense => (
//                         <tr key={expense.id}>
//                             <td>{expense.name}</td>
//                             <td>{expense.description}</td>
//                             <td>{expense.price}</td>
//                             <td>{expense.amount}</td>
//                             <td>{expense.category}</td>
//                             <td>{new Date(expense.date).toLocaleDateString()}</td>
//                             <td>
//                                 <Button
//                                     variant="info"
//                                     size="sm"
//                                     className="me-2"
//                                     onClick={() => handleEdit(expense)}
//                                 >
//                                     Edit
//                                 </Button>
//                                 <Button
//                                     variant="danger"
//                                     size="sm"
//                                     onClick={() => handleDelete(expense.id)}
//                                 >
//                                     Delete
//                                 </Button>
//                             </td>
//                         </tr>
//                     ))}
//                     </tbody>
//                 </Table>
//             )}
//
//             <Modal show={showModal} onHide={() => setShowModal(false)}>
//                 <Modal.Header closeButton>
//                     <Modal.Title>{currentExpense.id ? 'Edit' : 'Add'} Expense</Modal.Title>
//                 </Modal.Header>
//                 <Form onSubmit={handleSubmit}>
//                     <Modal.Body>
//                         <Form.Group className="mb-3">
//                             <Form.Label>Name</Form.Label>
//                             <Form.Control
//                                 type="text"
//                                 name="name"
//                                 value={currentExpense.name || ''}
//                                 onChange={handleInputChange}
//                                 required
//                             />
//                         </Form.Group>
//                         <Form.Group className="mb-3">
//                             <Form.Label>Description</Form.Label>
//                             <Form.Control
//                                 type="text"
//                                 name="description"
//                                 value={currentExpense.description || ''}
//                                 onChange={handleInputChange}
//                             />
//                         </Form.Group>
//                         <Form.Group className="mb-3">
//                             <Form.Label>Price</Form.Label>
//                             <Form.Control
//                                 type="number"
//                                 name="price"
//                                 value={currentExpense.price || ''}
//                                 onChange={handleInputChange}
//                                 required
//                                 min="0"
//                                 step="0.01"
//                             />
//                         </Form.Group>
//                         <Form.Group className="mb-3">
//                             <Form.Label>Amount</Form.Label>
//                             <Form.Control
//                                 type="number"
//                                 name="amount"
//                                 value={currentExpense.amount || ''}
//                                 onChange={handleInputChange}
//                                 required
//                                 min="0"
//                                 step="0.01"
//                             />
//                         </Form.Group>
//                         <Form.Group className="mb-3">
//                             <Form.Label>Category</Form.Label>
//                             <Form.Select
//                                 name="category"
//                                 value={currentExpense.category || ''}
//                                 onChange={handleInputChange}
//                                 required
//                             >
//                                 <option value="">Select category</option>
//                                 {categories.map(category => (
//                                     <option key={category} value={category}>{category}</option>
//                                 ))}
//                             </Form.Select>
//                         </Form.Group>
//                         <Form.Group className="mb-3">
//                             <Form.Label>Date</Form.Label>
//                             <Form.Control
//                                 type="date"
//                                 name="date"
//                                 value={currentExpense.date ? new Date(currentExpense.date).toISOString().split('T')[0] : ''}
//                                 onChange={handleInputChange}
//                                 required
//                             />
//                         </Form.Group>
//                     </Modal.Body>
//                     <Modal.Footer>
//                         <Button variant="secondary" onClick={() => setShowModal(false)}>
//                             Close
//                         </Button>
//                         <Button variant="primary" type="submit">
//                             Save
//                         </Button>
//                     </Modal.Footer>
//                 </Form>
//             </Modal>
//         </Container>
//     );
// };
//
// export default ExpensesPage;

import TransactionPage from './TransactionPage';
import { expenseService } from '../services/expenseService';
import { expenseCategories } from '../services/expenseService';

const ExpensesPage = () => {
    return (
        <TransactionPage
            title="Expenses Overview"
            service={expenseService}
            categories={expenseCategories}
            isExpense={true}
        />
    );
};

export default ExpensesPage;