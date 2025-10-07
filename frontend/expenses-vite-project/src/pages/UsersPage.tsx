import { useEffect, useState } from 'react';
import { Table, Button, Container, Form, Modal, Alert, Spinner } from 'react-bootstrap';
import { userService } from '../services/userService';
import { User } from '../models/user';
import { jwtService } from '../services/jwtService';

const UsersPage = () => {
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [showModal, setShowModal] = useState(false);
    const [currentUser, setCurrentUser] = useState<Partial<User>>({ role: 'SYSTEM_USER' });
    const [authenticatedUser, setAuthenticatedUser] = useState<User | null>(null);
    const [accessDenied, setAccessDenied] = useState(false);
    const [authenticatedUsername, setAuthenticatedUsername] = useState<string | null>(null);

    useEffect(() => {
        fetchAuthenticatedUsername();
        checkAccess();
    }, []);

    const fetchAuthenticatedUsername = async () => {
        try {
            const username = await jwtService.extractAuthenticatedUsername(localStorage.getItem('token') || '');
            setAuthenticatedUsername(username);
        } catch (err) {
            setError('Failed to fetch authenticated user');
        }
    };

    const checkAccess = async () => {
        try {
            const isAdmin = await userService.isAdmin();
            if (!isAdmin) {
                setAccessDenied(true);
                return;
            }
            fetchUsers();
        } catch (err) {
            setError('Failed to verify access');
        }
    };

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const data = await userService.getAllUsers();
            setUsers(data);
        } catch (err) {
            setError('Failed to fetch users');
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setCurrentUser((prev) => ({ ...prev, [name]: value }));
    };

    const handleEdit = (user: User) => {
        setCurrentUser(user);
        setShowModal(true);
    };

    const handleDelete = async (id: string) => {
        const isConfirmed = window.confirm('Are you sure you want to delete this user?');
        if (!isConfirmed) {
            return;
        }

        try {
            if (authenticatedUser?.id === id) {
                setError('You cannot delete yourself');
                return;
            }
            await userService.deleteUser(id);
            fetchUsers();
        } catch (err) {
            setError('Failed to delete user');
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        // Проверяем, что role не null и не undefined
        if (!currentUser.role) {
            setError('Role is required');
            return;
        }
        try {
            console.log('Sending data:', currentUser); // Логирование для отладки
            const userToSend = {
                ...currentUser,
                role: currentUser.role || 'SYSTEM_USER', // Гарантируем, что role не null
            };
            if (currentUser.id) {
                await userService.updateUser(userToSend as User);
            } else {
                await userService.createUser(userToSend as Omit<User, 'id'>);
            }
            setShowModal(false);
            setCurrentUser({ role: 'SYSTEM_USER' }); // Сбрасываем currentUser
            fetchUsers();
        } catch (err: any) {
            setError(`Failed to save user: ${err.message || 'Unknown error'}`);
        }
    };

    const handleAddUser = () => {
        setCurrentUser({ role: 'SYSTEM_USER' }); // Сбрасываем currentUser
        setShowModal(true);
    };

    if (accessDenied) {
        return (
            <Container className="mt-5">
                <Alert variant="danger">You do not have access to this page.</Alert>
            </Container>
        );
    }

    return (
        <Container>
            <h1>Users</h1>
            {error && <Alert variant="danger">{error}</Alert>}
            {loading ? (
                <Spinner animation="border" />
            ) : (
                <Table striped bordered hover>
                    <thead>
                    <tr>
                        <th>Username</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Actions</th>
                    </tr>
                    </thead>
                    <tbody>
                    {users.map((user) => (
                        <tr key={user.id}>
                            <td>{user.username}</td>
                            <td>{user.email}</td>
                            <td>{user.role}</td>
                            <td>
                                {user.username !== authenticatedUsername && (
                                    <>
                                        <Button variant="info" onClick={() => handleEdit(user)}>
                                            Edit
                                        </Button>{' '}
                                        <Button variant="danger" onClick={() => handleDelete(user.id)}>
                                            Delete
                                        </Button>
                                    </>
                                )}
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </Table>
            )}
            <Button onClick={handleAddUser}>Add User</Button>
            <Modal show={showModal} onHide={() => setShowModal(false)}>
                <Modal.Header closeButton>
                    <Modal.Title>{currentUser.id ? 'Edit User' : 'Add User'}</Modal.Title>
                </Modal.Header>
                <Form onSubmit={handleSubmit}>
                    <Modal.Body>
                        <Form.Group>
                            <Form.Label>Username</Form.Label>
                            <Form.Control
                                type="text"
                                name="username"
                                value={currentUser.username || ''}
                                onChange={handleInputChange}
                                required
                            />
                        </Form.Group>
                        <Form.Group>
                            <Form.Label>Email</Form.Label>
                            <Form.Control
                                type="email"
                                name="email"
                                value={currentUser.email || ''}
                                onChange={handleInputChange}
                                required
                            />
                        </Form.Group>
                        <Form.Group>
                            <Form.Label>Role</Form.Label>
                            <Form.Select
                                name="role"
                                value={currentUser.role || 'SYSTEM_USER'}
                                onChange={handleInputChange}
                                required
                            >
                                <option value="SYSTEM_USER">System User</option>
                                <option value="SYSTEM_ADMIN">System Admin</option>
                            </Form.Select>
                        </Form.Group>
                        <Form.Group>
                            <Form.Label>Password</Form.Label>
                            <Form.Control
                                type="password"
                                name="password"
                                value={currentUser.password || ''}
                                onChange={handleInputChange}
                                minLength={4}
                                maxLength={16}
                                required={!currentUser.id} // Password required only for creation
                            />
                            <Form.Text className="text-muted">
                                Password must be between 4 and 16 characters.
                            </Form.Text>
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

export default UsersPage;