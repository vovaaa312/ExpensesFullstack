// import { useState, useEffect } from 'react';
// import { Table, Button, Container, Form, Modal, Alert, Pagination, Card, Row, Col } from 'react-bootstrap';
// import { Income } from '../models/income';
// import { incomeCategories, IncomeCategory, incomeService } from '../services/incomeService';
// import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, PieChart, Pie, Cell } from 'recharts';
//
// const IncomesPage = () => {
//     const [incomes, setIncomes] = useState<Income[]>([]);
//     const [loading, setLoading] = useState(true);
//     const [error, setError] = useState<string | null>(null);
//     const [showModal, setShowModal] = useState(false);
//     const [currentIncome, setCurrentIncome] = useState<Partial<Income>>({});
//     const [categories] = useState<IncomeCategory[]>(incomeCategories);
//     const [searchQuery, setSearchQuery] = useState('');
//     const [currentPage, setCurrentPage] = useState(1);
//     const [itemsPerPage] = useState(10);
//     const [sortField, setSortField] = useState<keyof Income | ''>('');
//     const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
//     const [startDate, setStartDate] = useState('');
//     const [endDate, setEndDate] = useState('');
//
//     useEffect(() => {
//         fetchIncomes();
//     }, []);
//
//     useEffect(() => {
//         const applyFilters = async () => {
//             try {
//                 setLoading(true);
//                 if (!startDate && !endDate) {
//                     const data = await incomeService.findAll();
//                     setIncomes(data);
//                 } else if (startDate && !endDate) {
//                     const data = await incomeService.findByDateAfter(startDate);
//                     setIncomes(data);
//                 } else if (!startDate && endDate) {
//                     const data = await incomeService.findByDateBefore(endDate);
//                     setIncomes(data);
//                 } else {
//                     const data = await incomeService.findByDateRange(startDate, endDate);
//                     setIncomes(data);
//                 }
//                 setCurrentPage(1);
//                 setError(null);
//             } catch (err) {
//                 setError('Failed to fetch incomes by date range');
//             } finally {
//                 setLoading(false);
//             }
//         };
//
//         applyFilters();
//     }, [startDate, endDate]);
//
//     const fetchIncomes = async () => {
//         try {
//             setLoading(true);
//             const data = await incomeService.findAll();
//             setIncomes(data);
//             setError(null);
//             setCurrentPage(1);
//         } catch (err) {
//             setError(err instanceof Error ? err.message : 'Failed to fetch incomes');
//         } finally {
//             setLoading(false);
//         }
//     };
//
//     const handleSort = (field: keyof Income) => {
//         const newOrder = sortField === field && sortOrder === 'asc' ? 'desc' : 'asc';
//         setSortField(field);
//         setSortOrder(newOrder);
//
//         const sortedIncomes = [...incomes].sort((a, b) => {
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
//         setIncomes(sortedIncomes);
//         setCurrentPage(1);
//     };
//
//     const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
//         const { name, value } = e.target;
//         setCurrentIncome(prev => ({
//             ...prev,
//             [name]: name === 'amount' ? parseFloat(value) || 0 : value,
//         }));
//     };
//
//     const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//         setSearchQuery(e.target.value);
//         setCurrentPage(1);
//     };
//
//     const handleSubmit = async (e: React.FormEvent) => {
//         e.preventDefault();
//         try {
//             if (currentIncome.id) {
//                 await incomeService.update(currentIncome as Income);
//             } else {
//                 await incomeService.add({
//                     name: currentIncome.name || '',
//                     description: currentIncome.description || '',
//                     amount: currentIncome.amount || 0,
//                     category: currentIncome.category || '',
//                     date: currentIncome.date || new Date().toISOString(),
//                     userId: '',
//                 });
//             }
//             setShowModal(false);
//             fetchIncomes();
//         } catch (err) {
//             setError(err instanceof Error ? err.message : 'Operation failed');
//         }
//     };
//
//     const handleEdit = (income: Income) => {
//         setCurrentIncome(income);
//         setShowModal(true);
//     };
//
//     const handleDelete = async (id: string) => {
//         const isConfirmed = window.confirm('Are you sure you want to delete?');
//         if (!isConfirmed) return;
//         try {
//             await incomeService.delete(id);
//             fetchIncomes();
//         } catch (err) {
//             setError(err instanceof Error ? err.message : 'Delete failed');
//         }
//     };
//
//     const handleClearFilters = async () => {
//         setStartDate('');
//         setEndDate('');
//         setSearchQuery('');
//         setCurrentPage(1);
//         await fetchIncomes();
//     };
//
//     const filteredIncomes = incomes.filter(income =>
//         income.name.toLowerCase().includes(searchQuery.toLowerCase())
//     );
//
//     const indexOfLastIncome = currentPage * itemsPerPage;
//     const indexOfFirstIncome = indexOfLastIncome - itemsPerPage;
//     const currentIncomes = filteredIncomes.slice(indexOfFirstIncome, indexOfLastIncome);
//     const totalPages = Math.ceil(filteredIncomes.length / itemsPerPage);
//
//     const totalIncomes = incomes.reduce((sum, income) => sum + income.amount, 0);
//     const incomesByCategory = categories.map(category => ({
//         name: category,
//         value: incomes
//             .filter(income => income.category === category)
//             .reduce((sum, income) => sum + income.amount, 0),
//     })).filter(item => item.value > 0);
//
//     const incomesByDate = incomes
//         .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
//         .map(income => ({
//             date: new Date(income.date).toLocaleDateString(),
//             amount: income.amount,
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
//                     <h1>Incomes Overview</h1>
//                 </Col>
//                 <Col className="text-end">
//                     <Button variant="primary" onClick={() => {
//                         setCurrentIncome({});
//                         setShowModal(true);
//                     }}>
//                         Add Income
//                     </Button>
//                 </Col>
//             </Row>
//
//             <Row className="mb-4">
//                 <Col md={4}>
//                     <Card>
//                         <Card.Body>
//                             <Card.Title>Total Incomes</Card.Title>
//                             <Card.Text className="fs-4">{totalIncomes.toFixed(2)}</Card.Text>
//                         </Card.Body>
//                     </Card>
//                 </Col>
//                 <Col md={4}>
//                     <Card>
//                         <Card.Body>
//                             <Card.Title>This Month</Card.Title>
//                             <Card.Text className="fs-4">
//                                 {incomes
//                                     .filter(inc => new Date(inc.date).getMonth() === new Date().getMonth())
//                                     .reduce((sum, inc) => sum + inc.amount, 0)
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
//                                 {incomes
//                                     .filter(inc => new Date(inc.date).getMonth() === new Date().getMonth() - 1)
//                                     .reduce((sum, inc) => sum + inc.amount, 0)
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
//                             <Card.Title>Incomes by Category</Card.Title>
//                             <PieChart width={400} height={300}>
//                                 <Pie
//                                     data={incomesByCategory}
//                                     cx={200}
//                                     cy={150}
//                                     outerRadius={100}
//                                     fill="#8884d8"
//                                     dataKey="value"
//                                     label
//                                 >
//                                     {incomesByCategory.map((entry, index) => (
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
//                             <Card.Title>Incomes Over Time</Card.Title>
//                             <LineChart width={500} height={300} data={incomesByDate}>
//                                 <CartesianGrid strokeDasharray="3 3" />
//                                 <XAxis dataKey="date" />
//                                 <YAxis />
//                                 <Tooltip />
//                                 <Legend />
//                                 <Line type="monotone" dataKey="amount" stroke="#82ca9d" />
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
//                 <>
//                     <Table striped bordered hover>
//                         <thead>
//                         <tr>
//                             <th onClick={() => handleSort('name')} style={{ cursor: 'pointer' }}>
//                                 Name {sortField === 'name' && (sortOrder === 'asc' ? '↑' : '↓')}
//                             </th>
//                             <th onClick={() => handleSort('description')} style={{ cursor: 'pointer' }}>
//                                 Description {sortField === 'description' && (sortOrder === 'asc' ? '↑' : '↓')}
//                             </th>
//                             <th onClick={() => handleSort('amount')} style={{ cursor: 'pointer' }}>
//                                 Amount {sortField === 'amount' && (sortOrder === 'asc' ? '↑' : '↓')}
//                             </th>
//                             <th onClick={() => handleSort('category')} style={{ cursor: 'pointer' }}>
//                                 Category {sortField === 'category' && (sortOrder === 'asc' ? '↑' : '↓')}
//                             </th>
//                             <th onClick={() => handleSort('date')} style={{ cursor: 'pointer' }}>
//                                 Date {sortField === 'date' && (sortOrder === 'asc' ? '↑' : '↓')}
//                             </th>
//                             <th>Actions</th>
//                         </tr>
//                         </thead>
//                         <tbody>
//                         {currentIncomes.map(income => (
//                             <tr key={income.id}>
//                                 <td>{income.name}</td>
//                                 <td>{income.description}</td>
//                                 <td>{income.amount}</td>
//                                 <td>{income.category}</td>
//                                 <td>{new Date(income.date).toLocaleDateString()}</td>
//                                 <td>
//                                     <Button
//                                         variant="info"
//                                         size="sm"
//                                         className="me-2"
//                                         onClick={() => handleEdit(income)}
//                                     >
//                                         Edit
//                                     </Button>
//                                     <Button
//                                         variant="danger"
//                                         size="sm"
//                                         onClick={() => handleDelete(income.id)}
//                                     >
//                                         Delete
//                                     </Button>
//                                 </td>
//                             </tr>
//                         ))}
//                         </tbody>
//                     </Table>
//                 </>
//             )}
//
//             <Modal show={showModal} onHide={() => setShowModal(false)}>
//                 <Modal.Header closeButton>
//                     <Modal.Title>{currentIncome.id ? 'Edit' : 'Add'} Income</Modal.Title>
//                 </Modal.Header>
//                 <Form onSubmit={handleSubmit}>
//                     <Modal.Body>
//                         <Form.Group className="mb-3">
//                             <Form.Label>Name</Form.Label>
//                             <Form.Control
//                                 type="text"
//                                 name="name"
//                                 value={currentIncome.name || ''}
//                                 onChange={handleInputChange}
//                                 required
//                             />
//                         </Form.Group>
//                         <Form.Group className="mb-3">
//                             <Form.Label>Description</Form.Label>
//                             <Form.Control
//                                 type="text"
//                                 name="description"
//                                 value={currentIncome.description || ''}
//                                 onChange={handleInputChange}
//                             />
//                         </Form.Group>
//                         <Form.Group className="mb-3">
//                             <Form.Label>Amount</Form.Label>
//                             <Form.Control
//                                 type="number"
//                                 name="amount"
//                                 value={currentIncome.amount || ''}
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
//                                 value={currentIncome.category || ''}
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
//                                 value={currentIncome.date ? new Date(currentIncome.date).toISOString().split('T')[0] : ''}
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
// export default IncomesPage;

import TransactionPage from './TransactionPage';
import { incomeService } from '../services/incomeService';
import { incomeCategories } from '../services/incomeService';

const IncomesPage = () => {
    return (
        <TransactionPage
            title="Incomes Overview"
            service={incomeService}
            categories={incomeCategories}
            isExpense={false}
        />
    );
};

export default IncomesPage;