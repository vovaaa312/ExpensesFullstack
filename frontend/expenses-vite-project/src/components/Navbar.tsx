import {Link, useNavigate} from 'react-router-dom';
import {useAuth} from '../contexts/AuthContext';
import {Container, Nav, Navbar as BsNavbar, Button} from 'react-bootstrap';
import {useEffect, useState} from 'react';
import {jwtService} from '../services/jwtService';
import {userService} from "../services/userService.ts";

const Navbar = () => {
    const {isAuthenticated, logout} = useAuth();
    const navigate = useNavigate();
    const [username, setUsername] = useState<string | null>(null);
    const [isAdmin, setIsAdmin] = useState(false);


    useEffect(() => {
        const fetchUsername = async () => {
            if (isAuthenticated) {
                try {
                    const fetchedUsername = await jwtService.extractAuthenticatedUsername();
                    setUsername(fetchedUsername);

                    const adminStatus = await userService.isAdmin();
                    setIsAdmin(adminStatus);
                } catch (error) {
                    console.error('Failed to fetch username:', error);
                }
            }
        };
        fetchUsername();
    }, [isAuthenticated]);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <BsNavbar bg="dark" variant="dark" expand="lg" className="mb-4">
            <Container>
                <BsNavbar.Brand as={Link} to="/">Expense Tracker</BsNavbar.Brand>
                <BsNavbar.Toggle aria-controls="basic-navbar-nav"/>
                <BsNavbar.Collapse id="basic-navbar-nav">
                    <Nav className="me-auto">
                        {isAuthenticated && (
                            <>
                                <Nav.Link as={Link} to="/expenses">Expenses</Nav.Link>
                                <Nav.Link as={Link} to="/incomes">Incomes</Nav.Link>
                                {isAdmin && <Nav.Link as={Link} to="/users">Users</Nav.Link>}

                            </>
                        )}
                    </Nav>
                    <Nav>
                        {isAuthenticated ? (
                            <>
                                {username && (
                                    <Nav.Link as={Link} to="/profile" className="text-light">
                                        {username}
                                    </Nav.Link>
                                )}
                                <Button variant="outline-light" onClick={handleLogout}>Logout</Button>
                            </>
                        ) : (
                            <>
                                <Nav.Link as={Link} to="/login">Login</Nav.Link>
                                <Nav.Link as={Link} to="/register">Register</Nav.Link>
                            </>
                        )}
                    </Nav>
                </BsNavbar.Collapse>
            </Container>
        </BsNavbar>
    );
};

export default Navbar;